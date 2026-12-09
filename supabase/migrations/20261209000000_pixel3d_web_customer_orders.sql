-- Apply as the Supabase database owner. Keeps existing guest checkout policies intact.
begin;

create schema if not exists pixel3d_web_private;
revoke all on schema pixel3d_web_private from public, anon, authenticated, service_role;

create table if not exists pixel3d_web_private.customer_orders (
  enquiry_id uuid primary key references public.customer_enquiries (id) on delete cascade,
  customer_user_id uuid not null references auth.users (id) on delete cascade,
  order_intent text not null check (order_intent in ('pay_now', 'free_demo')),
  payment_percent smallint not null check (payment_percent in (50, 100)),
  total_amount integer not null check (total_amount > 0),
  verified_paid_amount integer not null default 0,
  payment_verified_at timestamptz,
  check (verified_paid_amount between 0 and total_amount),
  check ((verified_paid_amount > 0) = (payment_verified_at is not null))
);

alter table pixel3d_web_private.customer_orders enable row level security;
revoke all on pixel3d_web_private.customer_orders from public, anon, authenticated, service_role;
create index if not exists customer_orders_user_idx
  on pixel3d_web_private.customer_orders (customer_user_id);

create or replace function public.create_pixel3d_customer_order(
  p_enquiry_id uuid,
  p_customer_name text,
  p_phone text,
  p_service text,
  p_message text,
  p_payment_percent integer,
  p_order_intent text,
  p_total_amount integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  account_id uuid := auth.uid();
  customer_email text;
  customer_name_value text := pg_catalog.btrim(p_customer_name);
  phone_value text := pg_catalog.regexp_replace(p_phone, '[[:space:]()-]', '', 'g');
  message_value text := pg_catalog.btrim(p_message);
  package_price integer;
  existing_order record;
  inserted_id uuid;
begin
  select user_record.email into customer_email
    from auth.users as user_record
    where user_record.id = account_id
      and user_record.email_confirmed_at is not null
      and user_record.email <> '';

  if customer_email is null then
    raise exception using errcode = '42501', message = 'Sign in with a verified email to place an order.';
  end if;

  if p_enquiry_id is null then
    raise exception using errcode = '22023', message = 'An order request ID is required.';
  end if;

  package_price := case p_service
    when 'Starter' then 6000
    when 'Business' then 12000
    when 'Premium' then 20000
  end;
  if package_price is null then
    raise exception using errcode = '22023', message = 'Choose an available website package.';
  end if;

  if p_total_amount is distinct from package_price then
    raise exception using errcode = '22023', message = 'The package price has changed. Reload the website and try again.';
  end if;

  if p_payment_percent is null or p_payment_percent not in (50, 100)
     or p_order_intent is null or p_order_intent not in ('pay_now', 'free_demo') then
    raise exception using errcode = '22023', message = 'Choose an available payment option.';
  end if;

  if customer_name_value is null or customer_name_value !~ '[^[:space:]]'
     or pg_catalog.char_length(customer_name_value) > 100 then
    raise exception using errcode = '22023', message = 'Enter a name up to 100 characters.';
  end if;
  if phone_value is null or phone_value !~ '^[+]?[0-9]{7,15}$' then
    raise exception using errcode = '22023', message = 'Enter a valid WhatsApp number.';
  end if;
  if message_value is null or message_value !~ '[^[:space:]]'
     or pg_catalog.char_length(message_value) > 2000 then
    raise exception using errcode = '22023', message = 'Enter a business name and keep order details under 2,000 characters.';
  end if;

  -- Serialize retries before checking both the enquiry and its private link.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pixel3d.web_order:' || p_enquiry_id::text, 0)
  );

  select web_order.customer_user_id, web_order.payment_percent, web_order.order_intent, enquiry.service
    into existing_order
    from pixel3d_web_private.customer_orders as web_order
    join public.customer_enquiries as enquiry on enquiry.id = web_order.enquiry_id
    where web_order.enquiry_id = p_enquiry_id;

  if found then
    if existing_order.customer_user_id <> account_id then
      raise exception using errcode = '22023', message = 'This order request ID is unavailable.';
    end if;
    if existing_order.service is distinct from p_service
       or existing_order.payment_percent <> p_payment_percent
       or existing_order.order_intent <> p_order_intent then
      raise exception using errcode = '22023', message = 'Start a new order to change the package or payment option.';
    end if;
    return p_enquiry_id;
  end if;

  insert into public.customer_enquiries (id, customer_name, phone, email, service, message, status)
  values (p_enquiry_id, customer_name_value, phone_value, customer_email, p_service, message_value, 'new')
  on conflict (id) do nothing
  returning id into inserted_id;

  if inserted_id is null then
    raise exception using errcode = '22023', message = 'This order request ID is unavailable.';
  end if;

  insert into pixel3d_web_private.customer_orders (enquiry_id, customer_user_id, order_intent, payment_percent, total_amount)
  values (inserted_id, account_id, p_order_intent, p_payment_percent, package_price);

  return inserted_id;
end;
$function$;

create or replace function public.list_pixel3d_customer_orders()
returns table (
  id uuid,
  created_at timestamptz,
  service text,
  status text,
  total_amount integer,
  verified_paid_amount integer,
  payment_percent integer,
  order_intent text,
  payment_verified_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $function$
  select enquiry.id, enquiry.created_at::timestamptz, enquiry.service::text, enquiry.status::text,
    web_order.total_amount, web_order.verified_paid_amount, web_order.payment_percent::integer,
    web_order.order_intent, web_order.payment_verified_at
  from pixel3d_web_private.customer_orders as web_order
  join public.customer_enquiries as enquiry on enquiry.id = web_order.enquiry_id
  where web_order.customer_user_id = (select auth.uid())
  order by enquiry.created_at desc nulls last, enquiry.id desc;
$function$;

-- Only an operator or a trusted service may record money already verified in UPI records.
-- The amount is the verified cumulative amount, in rupees.
create or replace function public.record_pixel3d_customer_payment(
  p_enquiry_id uuid,
  p_verified_paid_amount integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  order_total integer;
begin
  select web_order.total_amount into order_total
    from pixel3d_web_private.customer_orders as web_order
    where web_order.enquiry_id = p_enquiry_id
    for update;
  if not found or p_verified_paid_amount is null
     or p_verified_paid_amount not between 0 and order_total then
    raise exception using errcode = '22023', message = 'Enter a verified amount between zero and the order total.';
  end if;

  update pixel3d_web_private.customer_orders
    set verified_paid_amount = p_verified_paid_amount,
        payment_verified_at = case when p_verified_paid_amount > 0 then pg_catalog.statement_timestamp() end
    where enquiry_id = p_enquiry_id and verified_paid_amount <> p_verified_paid_amount;
end;
$function$;

revoke all on function public.create_pixel3d_customer_order(uuid, text, text, text, text, integer, text, integer)
  from public, anon, authenticated, service_role;
revoke all on function public.list_pixel3d_customer_orders() from public, anon, authenticated, service_role;
revoke all on function public.record_pixel3d_customer_payment(uuid, integer) from public, anon, authenticated, service_role;

grant execute on function public.create_pixel3d_customer_order(uuid, text, text, text, text, integer, text, integer) to authenticated;
grant execute on function public.list_pixel3d_customer_orders() to authenticated;
grant execute on function public.record_pixel3d_customer_payment(uuid, integer) to service_role;

notify pgrst, 'reload schema';

commit;