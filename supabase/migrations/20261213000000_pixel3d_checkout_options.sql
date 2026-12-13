-- Stores checkout display values outside the public website bundle.
begin;

create table if not exists pixel3d_web_private.checkout_options (
  singleton boolean primary key default true check (singleton),
  starter_inr integer not null check (starter_inr > 0),
  business_inr integer not null check (business_inr > 0),
  premium_inr integer not null check (premium_inr > 0),
  upi_id text not null check (upi_id ~ '^[[:alnum:]._-]+@[[:alnum:]._-]+$'),
  payee text not null check (char_length(payee) between 1 and 100),
  qr_data text not null check (qr_data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$')
);
alter table pixel3d_web_private.checkout_options enable row level security;
revoke all on pixel3d_web_private.checkout_options from public, anon, authenticated, service_role;

create or replace function public.get_pixel3d_checkout_options()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  options jsonb;
begin
  if not exists (
    select 1 from auth.users as customer
    where customer.id = (select auth.uid())
      and customer.email_confirmed_at is not null
      and customer.email <> ''
  ) then
    raise exception using errcode = '42501', message = 'Sign in with a verified email to see checkout options.';
  end if;

  select pg_catalog.jsonb_build_object(
    'prices', pg_catalog.jsonb_build_object(
      'Starter', starter_inr, 'Business', business_inr, 'Premium', premium_inr
    ),
    'upi_id', upi_id,
    'payee', payee,
    'qr_data', qr_data
  ) into strict options
  from pixel3d_web_private.checkout_options;

  return options;
end;
$function$;

revoke all on function public.get_pixel3d_checkout_options() from public, anon, authenticated, service_role;
grant execute on function public.get_pixel3d_checkout_options() to authenticated;

notify pgrst, 'reload schema';
commit;
