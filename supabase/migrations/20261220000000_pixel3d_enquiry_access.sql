-- Apply as project database owner. Website and mobile checkout use the
-- verified order functions. Legacy clients writing enquiries directly stop here.
begin;
set local lock_timeout = '4s';

-- Preserve existing records, policies, owner functions and private worker grants.
alter table public.customer_enquiries enable row level security;
revoke all privileges on table public.customer_enquiries from public, anon, authenticated;

-- Fail closed if another role still grants a browser role access.
do $guard$
declare
  client text;
begin
  foreach client in array array['anon','authenticated'] loop
    if pg_catalog.has_table_privilege(client, 'public.customer_enquiries',
        'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
       or pg_catalog.has_any_column_privilege(client, 'public.customer_enquiries',
        'SELECT, INSERT, UPDATE, REFERENCES') then
      raise exception 'Unexpected inherited customer enquiry access for %', client;
    end if;
  end loop;
end;
$guard$;

-- The order RPC returns an existing ID before INSERT for a valid retry.
-- Apply one shared rolling limit to paid and free-demo orders. Failed inserts
-- roll back the starter enquiry and cannot consume a referral or enqueue mail.
create or replace function pixel3d_web_private.limit_customer_orders()
returns trigger language plpgsql security invoker set search_path = ''
as $limit$
begin
  -- Skip privileged maintenance outside customer sessions.
  if auth.uid() is null then return new; end if;
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pixel3d.buyer:' || new.customer_user_id::text, 0)
  );
  if exists (
    select 1 from pixel3d_web_private.customer_orders o
    join public.customer_enquiries e on e.id = o.enquiry_id
    where o.customer_user_id = new.customer_user_id
      and e.created_at >= pg_catalog.statement_timestamp() - interval '10 minutes'
    offset 9 limit 1
  ) then
    raise exception using errcode = 'PT429', message = 'order_rate_limited';
  end if;
  return new;
end;
$limit$;

revoke all on function pixel3d_web_private.limit_customer_orders()
  from public, anon, authenticated, service_role;
create or replace trigger pixel3d_limit_customer_orders
before insert on pixel3d_web_private.customer_orders
for each row execute function pixel3d_web_private.limit_customer_orders();

notify pgrst, 'reload schema';
commit;
