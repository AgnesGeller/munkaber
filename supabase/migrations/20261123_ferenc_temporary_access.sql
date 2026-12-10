create table if not exists public.munkaber_manager_access (
  manager_name text primary key,
  pin_hash text not null check (length(pin_hash) = 64),
  access_until timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.munkaber_manager_access enable row level security;
revoke all on table public.munkaber_manager_access from anon, authenticated;

alter table public.munkaber_devices
  drop constraint if exists munkaber_devices_manager_name_check;

alter table public.munkaber_devices
  add constraint munkaber_devices_manager_name_check
  check (manager_name in ('Tamás', 'Ági', 'Ferenc'));

alter table public.munkaber_devices
  add column if not exists expires_at timestamptz;

create or replace function public.purge_expired_munkaber_access()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  delete from public.munkaber_devices
  where expires_at is not null and expires_at <= now();

  delete from public.munkaber_manager_access
  where access_until <= now();
end;
$$;

revoke all on function public.purge_expired_munkaber_access() from public, anon, authenticated;

select cron.unschedule(jobid)
from cron.job
where jobname = 'munkaber-temporary-access-expiry';

select cron.schedule(
  'munkaber-temporary-access-expiry',
  '0 * * * *',
  'select public.purge_expired_munkaber_access();'
);
