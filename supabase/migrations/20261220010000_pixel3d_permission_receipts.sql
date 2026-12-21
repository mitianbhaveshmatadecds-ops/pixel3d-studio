-- Website consent receipts. No backfill, auth hooks or change to legacy checkout.
begin;
set local lock_timeout = '4s';

-- This schema holds only the four checked routines. The data schema stays closed.
create schema if not exists pixel3d_consent_private;
revoke all on schema pixel3d_consent_private from public, anon, authenticated, service_role;
grant usage on schema pixel3d_consent_private to authenticated;

create table if not exists pixel3d_web_private.permission_notices (
  version text primary key,
  published_at timestamptz not null default clock_timestamp(),
  signup_text text not null,
  order_text text not null
);
alter table pixel3d_web_private.permission_notices enable row level security;
insert into pixel3d_web_private.permission_notices(version, signup_text, order_text) values (
  '2026-12-20.1',
  'I agree to Pixel3D Studio using my name and email to create my account and send verification codes.',
  'I agree to share my contact and project details with Pixel3D Studio for this order, including the demo, quote, billing and order updates by email.'
) on conflict (version) do nothing;

create table if not exists pixel3d_web_private.permission_receipts (
  receipt_id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  enquiry_id uuid unique references pixel3d_web_private.customer_orders(enquiry_id) on delete cascade,
  purpose text not null check (purpose in ('signup','free_demo','pay_now')),
  notice_version text not null references pixel3d_web_private.permission_notices(version),
  granted_at timestamptz not null default clock_timestamp(),
  withdrawn_at timestamptz,
  check ((purpose = 'signup') = (enquiry_id is null)),
  check (withdrawn_at is null or withdrawn_at >= granted_at)
);
create unique index if not exists one_website_signup_receipt
  on pixel3d_web_private.permission_receipts(account_id) where purpose = 'signup';
create index if not exists permission_history_by_account
  on pixel3d_web_private.permission_receipts(account_id, granted_at desc);
create index if not exists permission_notice_version_idx
  on pixel3d_web_private.permission_receipts(notice_version);
alter table pixel3d_web_private.permission_receipts enable row level security;
revoke all on pixel3d_web_private.permission_receipts, pixel3d_web_private.permission_notices
  from public, anon, authenticated, service_role;

-- Metadata only correlates the new signup. Authorization always comes from
-- the authenticated session and the verified account on the server.
create or replace function pixel3d_consent_private.record_pixel3d_signup_permission(
  p_attempt_id uuid, p_consent boolean, p_notice_version text
) returns uuid language plpgsql security definer set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  result uuid;
begin
  if p_consent is not true or p_notice_version is distinct from '2026-12-20.1'
     or not exists (
       select 1 from auth.users u join pixel3d_web_private.permission_notices n
         on n.version = p_notice_version and u.created_at >= n.published_at
       where u.id = actor and u.email_confirmed_at is not null
         and u.raw_user_meta_data->>'website_signup_attempt_id' = p_attempt_id::text
         and u.raw_user_meta_data->>'website_signup_notice' = p_notice_version
     ) then
    raise exception using errcode='42501', message='signup_permission_required';
  end if;
  insert into pixel3d_web_private.permission_receipts(account_id,purpose,notice_version)
    values (actor,'signup',p_notice_version)
    on conflict (account_id) where purpose='signup' do nothing;
  select receipt_id into strict result from pixel3d_web_private.permission_receipts
    where account_id=actor and purpose='signup';
  return result;
end;
$fn$;

-- Reuse the authoritative price, referral and rate checks in v2. Use the
-- same lock order so a retry cannot attach a receipt to an older order.
create or replace function pixel3d_consent_private.create_pixel3d_customer_order_v3(
  p_enquiry_id uuid, p_customer_name text, p_phone text, p_service text, p_message text,
  p_payment_percent integer, p_order_intent text, p_total_amount integer,
  p_referral_code text, p_consent boolean, p_notice_version text
) returns uuid language plpgsql security definer set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  result uuid;
  prior boolean;
begin
  if actor is null or p_consent is not true or p_notice_version is distinct from '2026-12-20.1' then
    raise exception using errcode='42501', message='order_permission_required';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('pixel3d.buyer:' || actor::text,0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('pixel3d.web_order:' || p_enquiry_id::text,0));
  prior := exists(select 1 from pixel3d_web_private.customer_orders where enquiry_id=p_enquiry_id);
  result := public.create_pixel3d_customer_order_v2(p_enquiry_id,p_customer_name,p_phone,
    p_service,p_message,p_payment_percent,p_order_intent,p_total_amount,p_referral_code);
  if result is null or result is distinct from p_enquiry_id then
    raise exception using errcode='22023', message='Order reference unavailable.';
  end if;
  if prior then
    if not exists (
      select 1 from pixel3d_web_private.permission_receipts r
      join public.customer_enquiries e on e.id=r.enquiry_id
      where r.account_id=actor and r.enquiry_id=result and r.purpose=p_order_intent
        and r.notice_version=p_notice_version and e.customer_name=pg_catalog.btrim(p_customer_name)
        and e.phone=pg_catalog.regexp_replace(p_phone,'[[:space:]()-]','','g')
        and e.message=pg_catalog.btrim(p_message)
    ) then
      raise exception using errcode='22023', message='Order reference unavailable.';
    end if;
  else
    insert into pixel3d_web_private.permission_receipts(account_id,enquiry_id,purpose,notice_version)
      values(actor,result,p_order_intent,p_notice_version);
  end if;
  return result;
end;
$fn$;

create or replace function pixel3d_consent_private.list_pixel3d_permissions()
returns table(receipt_id uuid,purpose text,enquiry_id uuid,notice_version text,
  granted_at timestamptz,withdrawn_at timestamptz)
language sql stable security definer set search_path = ''
as $fn$
  select r.receipt_id,r.purpose,r.enquiry_id,r.notice_version,r.granted_at,r.withdrawn_at
    from pixel3d_web_private.permission_receipts r join auth.users u on u.id=r.account_id
    where u.id=auth.uid() and u.email_confirmed_at is not null
    order by r.granted_at desc,r.receipt_id;
$fn$;

create or replace function pixel3d_consent_private.withdraw_pixel3d_permission(p_receipt_id uuid)
returns timestamptz language plpgsql security definer set search_path = ''
as $fn$
declare
  result timestamptz;
begin
  select r.withdrawn_at into result from pixel3d_web_private.permission_receipts r
    join auth.users u on u.id=r.account_id
    where r.receipt_id=p_receipt_id and u.id=auth.uid() and u.email_confirmed_at is not null
    for update of r;
  if not found then
    raise exception using errcode='42501', message='permission_unavailable';
  end if;
  if result is null then
    update pixel3d_web_private.permission_receipts set withdrawn_at=pg_catalog.clock_timestamp()
      where receipt_id=p_receipt_id and account_id=auth.uid() returning withdrawn_at into strict result;
  end if;
  return result;
end;
$fn$;

-- Keep exposed RPCs unprivileged. Each implementation checks the caller's
-- verified identity independently and cannot accept a customer ID from the caller.
create or replace function public.record_pixel3d_signup_permission(
  p_attempt_id uuid, p_consent boolean, p_notice_version text
) returns uuid language sql security invoker set search_path = ''
as $rpc$
  select pixel3d_consent_private.record_pixel3d_signup_permission($1,$2,$3);
$rpc$;

create or replace function public.create_pixel3d_customer_order_v3(
  p_enquiry_id uuid, p_customer_name text, p_phone text, p_service text, p_message text,
  p_payment_percent integer, p_order_intent text, p_total_amount integer,
  p_referral_code text, p_consent boolean, p_notice_version text
) returns uuid language sql security invoker set search_path = ''
as $rpc$
  select pixel3d_consent_private.create_pixel3d_customer_order_v3($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11);
$rpc$;

create or replace function public.list_pixel3d_permissions()
returns table(receipt_id uuid,purpose text,enquiry_id uuid,notice_version text,
  granted_at timestamptz,withdrawn_at timestamptz)
language sql stable security invoker set search_path = ''
as $rpc$
  select * from pixel3d_consent_private.list_pixel3d_permissions();
$rpc$;

create or replace function public.withdraw_pixel3d_permission(p_receipt_id uuid)
returns timestamptz language sql security invoker set search_path = ''
as $rpc$
  select pixel3d_consent_private.withdraw_pixel3d_permission($1);
$rpc$;

revoke all on function pixel3d_consent_private.record_pixel3d_signup_permission(uuid,boolean,text),
  pixel3d_consent_private.create_pixel3d_customer_order_v3(uuid,text,text,text,text,integer,text,integer,text,boolean,text),
  pixel3d_consent_private.list_pixel3d_permissions(), pixel3d_consent_private.withdraw_pixel3d_permission(uuid)
  from public, anon, authenticated, service_role;
grant execute on function pixel3d_consent_private.record_pixel3d_signup_permission(uuid,boolean,text),
  pixel3d_consent_private.create_pixel3d_customer_order_v3(uuid,text,text,text,text,integer,text,integer,text,boolean,text),
  pixel3d_consent_private.list_pixel3d_permissions(), pixel3d_consent_private.withdraw_pixel3d_permission(uuid)
  to authenticated;
revoke all on function public.record_pixel3d_signup_permission(uuid,boolean,text),
  public.create_pixel3d_customer_order_v3(uuid,text,text,text,text,integer,text,integer,text,boolean,text),
  public.list_pixel3d_permissions(), public.withdraw_pixel3d_permission(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.record_pixel3d_signup_permission(uuid,boolean,text),
  public.create_pixel3d_customer_order_v3(uuid,text,text,text,text,integer,text,integer,text,boolean,text),
  public.list_pixel3d_permissions(), public.withdraw_pixel3d_permission(uuid)
  to authenticated;
notify pgrst, 'reload schema';
commit;
