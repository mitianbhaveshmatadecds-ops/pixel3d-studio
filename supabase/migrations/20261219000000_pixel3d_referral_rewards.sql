-- Pixel3D Studio: per-account referral credit. No historical attribution from enquiry text.
-- Requires the two web checkout migrations. Review deployed RPCs before applying.
begin;

alter table pixel3d_web_private.customer_orders
  add column if not exists discount_amount integer not null default 0
  check (discount_amount >= 0 and discount_amount < total_amount);

create table if not exists pixel3d_web_private.invite_codes (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^PX-[A-Z0-9]{10}$')
);

-- One first-order attribution per referred account. Payment eligibility is read
-- directly from the same order the studio verifies, never from browser messages.
create table if not exists pixel3d_web_private.referrals (
  referred_id uuid primary key references auth.users(id) on delete cascade,
  referrer_id uuid not null references auth.users(id) on delete cascade,
  source_order uuid not null unique references pixel3d_web_private.customer_orders(enquiry_id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Keep the redemption timestamp even if a discounted order is later removed.
  redeemed_order uuid unique references pixel3d_web_private.customer_orders(enquiry_id) on delete set null,
  redeemed_at timestamptz,
  check (referred_id <> referrer_id),
  check (redeemed_order is null or (redeemed_at is not null and source_order <> redeemed_order))
);
create index if not exists pixel3d_open_referrals_idx
  on pixel3d_web_private.referrals(referrer_id, created_at) where redeemed_at is null;
alter table pixel3d_web_private.invite_codes enable row level security;
alter table pixel3d_web_private.referrals enable row level security;
revoke all on pixel3d_web_private.invite_codes, pixel3d_web_private.referrals
  from public, anon, authenticated, service_role;

create or replace function public.get_pixel3d_referral_summary()
returns jsonb language plpgsql security definer set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  my_code text;
  ready integer;
  waiting integer;
begin
  if not exists (select 1 from auth.users u where u.id = actor
      and u.email_confirmed_at is not null and u.email <> '') then
    raise exception using errcode='42501', message='Verified sign-in required.';
  end if;
  -- Codes are public identifiers. No email or account UUID is embedded.
  select i.code into my_code from pixel3d_web_private.invite_codes i where i.owner_id = actor;
  if my_code is null then
    for attempt in 1..5 loop
      insert into pixel3d_web_private.invite_codes(owner_id, code)
      values (actor, 'PX-' || pg_catalog.upper(pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 10)))
      on conflict do nothing;
      select i.code into my_code from pixel3d_web_private.invite_codes i where i.owner_id = actor;
      exit when my_code is not null;
    end loop;
  end if;
  if my_code is null then raise exception 'Unable to create invite code.'; end if;

  select count(*) filter (where o.verified_paid_amount > 0 and o.payment_verified_at is not null),
         count(*) filter (where o.verified_paid_amount = 0)
  into ready, waiting
  from pixel3d_web_private.referrals r
    join pixel3d_web_private.customer_orders o on o.enquiry_id = r.source_order and o.customer_user_id = r.referred_id
    join public.customer_enquiries e on e.id = o.enquiry_id
  where r.referrer_id = actor and r.redeemed_at is null and e.status::text not in ('cancelled','rejected');

  return pg_catalog.jsonb_build_object(
    'code', my_code, 'available', ready, 'pending', waiting,
    'first_order', not exists (select 1 from pixel3d_web_private.customer_orders o where o.customer_user_id = actor)
  );
end;
$fn$;

create or replace function public.create_pixel3d_customer_order_v2(
  p_enquiry_id uuid,
  p_customer_name text,
  p_phone text,
  p_service text,
  p_message text,
  p_payment_percent integer,
  p_order_intent text,
  p_total_amount integer,
  p_referral_code text
)
returns uuid language plpgsql security definer set search_path = ''
as $fn$
declare
  account_id uuid := auth.uid();
  customer_email text;
  name_value text := pg_catalog.btrim(p_customer_name);
  phone_value text := pg_catalog.regexp_replace(p_phone, '[[:space:]()-]', '', 'g');
  message_value text := pg_catalog.btrim(p_message);
  catalogue_price integer;
  discount integer := 0;
  sponsor uuid;
  credit_source uuid;
  existing_order record;
  inserted_id uuid;
begin
  select u.email into customer_email from auth.users u where u.id = account_id
    and u.email_confirmed_at is not null and u.email <> '';
  if customer_email is null then
    raise exception using errcode='42501', message='Verified sign-in required.';
  end if;
  if p_enquiry_id is null or p_payment_percent is null or p_payment_percent not in (50,100)
     or p_order_intent is null or p_order_intent not in ('pay_now','free_demo')
     or name_value is null or name_value !~ '[^[:space:]]' or pg_catalog.char_length(name_value) > 100
     or phone_value is null or phone_value !~ '^[+]?[0-9]{7,15}$'
     or message_value is null or message_value !~ '[^[:space:]]' or pg_catalog.char_length(message_value) > 2000 then
    raise exception using errcode='22023', message='Check order details.';
  end if;

  -- Serialize all orders for the buyer (first-order attribution and single spend),
  -- and all retries for the order ID. Replay an accepted total before repricing.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('pixel3d.buyer:' || account_id::text, 0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('pixel3d.web_order:' || p_enquiry_id::text, 0));
  select o.customer_user_id, o.payment_percent, o.order_intent, o.total_amount, e.service
    into existing_order
    from pixel3d_web_private.customer_orders o
    join public.customer_enquiries e on e.id = o.enquiry_id
    where o.enquiry_id = p_enquiry_id;
  if found then
    if existing_order.customer_user_id <> account_id or existing_order.service is distinct from p_service
       or existing_order.payment_percent <> p_payment_percent or existing_order.order_intent <> p_order_intent
       or existing_order.total_amount is distinct from p_total_amount then
      raise exception using errcode='22023', message='Order reference unavailable.';
    end if;
    return p_enquiry_id;
  end if;

  if p_referral_code is not null then
    select i.owner_id into sponsor from pixel3d_web_private.invite_codes i
      where i.code = p_referral_code and i.owner_id <> account_id;
    if sponsor is null or exists (select 1 from pixel3d_web_private.customer_orders o where o.customer_user_id = account_id) then
      raise exception using errcode='22023', message='referral_unavailable';
    end if;
  end if;

  select case p_service when 'Starter' then c.starter_inr when 'Business' then c.business_inr
                        when 'Premium' then c.premium_inr end
    into catalogue_price from pixel3d_web_private.checkout_options c where c.singleton for share;
  if catalogue_price is null then
    raise exception using errcode='22023', message='Invalid website package.';
  end if;

  -- First verified funds count, including a partial advance. Full payment
  -- updates this same row. Corrections to zero suspend an unspent reward.
  select r.source_order into credit_source
    from pixel3d_web_private.referrals r
    join pixel3d_web_private.customer_orders o on o.enquiry_id = r.source_order and o.customer_user_id = r.referred_id
    join public.customer_enquiries e on e.id = o.enquiry_id
    where r.referrer_id = account_id and r.redeemed_at is null
      and o.verified_paid_amount > 0 and o.payment_verified_at is not null
      and e.status::text not in ('cancelled','rejected')
    order by r.created_at, r.source_order
    limit 1 for update of r, o, e;
  if credit_source is not null then
    discount := pg_catalog.round(catalogue_price::numeric * 0.05)::integer;
    if discount <= 0 then raise exception 'Invalid referral price.'; end if;
  end if;
  if p_total_amount is distinct from catalogue_price - discount then
    raise exception using errcode='22023', message='checkout_price_changed';
  end if;

  insert into public.customer_enquiries(id,customer_name,phone,email,service,message,status)
    values (p_enquiry_id,name_value,phone_value,customer_email,p_service,message_value,'new')
    on conflict (id) do nothing returning id into inserted_id;
  if inserted_id is null then raise exception using errcode='22023', message='Order reference unavailable.'; end if;
  insert into pixel3d_web_private.customer_orders
    (enquiry_id,customer_user_id,order_intent,payment_percent,total_amount,discount_amount)
    values (inserted_id,account_id,p_order_intent,p_payment_percent,catalogue_price - discount,discount);

  if sponsor is not null then
    insert into pixel3d_web_private.referrals(referred_id,referrer_id,source_order)
      values (account_id,sponsor,inserted_id);
  end if;
  if credit_source is not null then
    update pixel3d_web_private.referrals set redeemed_order = inserted_id, redeemed_at = pg_catalog.statement_timestamp()
      where source_order = credit_source and redeemed_at is null and referrer_id = account_id;
    if not found then raise exception 'checkout_price_changed'; end if;
  end if;
  return inserted_id;
end;
$fn$;

-- Keep the existing signature for older checkouts. Never silently change an
-- amount that has already been shown to a buyer.
create or replace function public.create_pixel3d_customer_order(
  p_enquiry_id uuid, p_customer_name text, p_phone text, p_service text, p_message text,
  p_payment_percent integer, p_order_intent text, p_total_amount integer
)
returns uuid language sql security definer set search_path = ''
as $fn$
  select public.create_pixel3d_customer_order_v2(p_enquiry_id,p_customer_name,p_phone,p_service,
    p_message,p_payment_percent,p_order_intent,p_total_amount,null::text);
$fn$;

create or replace function public.list_pixel3d_customer_orders_v2()
returns table (
  id uuid, created_at timestamptz, service text, status text, total_amount integer,
  verified_paid_amount integer, payment_percent integer, order_intent text,
  payment_verified_at timestamptz, discount_amount integer
)
language sql stable security definer set search_path = ''
as $fn$
  select prev.*, o.discount_amount
  from public.list_pixel3d_customer_orders() prev
  join pixel3d_web_private.customer_orders o on o.enquiry_id = prev.id
  where o.customer_user_id = (select auth.uid())
  order by prev.created_at desc nulls last, prev.id desc;
$fn$;

revoke all on function public.get_pixel3d_referral_summary(),
  public.list_pixel3d_customer_orders_v2(),
  public.create_pixel3d_customer_order_v2(uuid,text,text,text,text,integer,text,integer,text),
  public.create_pixel3d_customer_order(uuid,text,text,text,text,integer,text,integer)
  from public, anon, authenticated, service_role;
grant execute on function public.get_pixel3d_referral_summary(),
  public.list_pixel3d_customer_orders_v2(),
  public.create_pixel3d_customer_order_v2(uuid,text,text,text,text,integer,text,integer,text),
  public.create_pixel3d_customer_order(uuid,text,text,text,text,integer,text,integer)
  to authenticated;
notify pgrst, 'reload schema';
commit;
