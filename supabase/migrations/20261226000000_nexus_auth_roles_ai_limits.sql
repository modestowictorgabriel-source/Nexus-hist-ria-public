-- NEXUS HISTORIA: auth roles, secure first-admin bootstrap, and guest AI rate limits.
-- Review against the live schema before applying. This migration is intentionally additive.

create schema if not exists nexus_private;
revoke all on schema nexus_private from public, anon;
grant usage on schema nexus_private to authenticated, service_role;

create table if not exists public.nexus_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nexus_user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nexus_ai_rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (ip_hash, window_start)
);

alter table public.nexus_profiles enable row level security;
alter table public.nexus_user_roles enable row level security;
alter table public.nexus_ai_rate_limits enable row level security;

revoke all on public.nexus_profiles from anon, authenticated;
revoke all on public.nexus_user_roles from anon, authenticated;
revoke all on public.nexus_ai_rate_limits from anon, authenticated;
grant select on public.nexus_profiles to authenticated;
grant select on public.nexus_user_roles to authenticated;

create or replace function nexus_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.nexus_user_roles r
    where r.user_id = (select auth.uid())
      and r.role = 'admin'
  );
$$;
revoke all on function nexus_private.is_admin() from public, anon;
grant execute on function nexus_private.is_admin() to authenticated;

drop policy if exists "NEXUS profiles read own or admin" on public.nexus_profiles;
create policy "NEXUS profiles read own or admin"
on public.nexus_profiles for select to authenticated
using (user_id = (select auth.uid()) or (select nexus_private.is_admin()));

drop policy if exists "NEXUS roles read own or admin" on public.nexus_user_roles;
create policy "NEXUS roles read own or admin"
on public.nexus_user_roles for select to authenticated
using (user_id = (select auth.uid()) or (select nexus_private.is_admin()));

create or replace function nexus_private.sync_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.nexus_profiles (user_id, email)
  values (new.id, new.email)
  on conflict (user_id) do update
    set email = excluded.email, updated_at = now();

  insert into public.nexus_user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists nexus_sync_auth_user_profile on auth.users;
create trigger nexus_sync_auth_user_profile
after insert or update of email on auth.users
for each row execute function nexus_private.sync_auth_user_profile();

insert into public.nexus_profiles (user_id, email)
select id, email from auth.users
on conflict (user_id) do update
  set email = excluded.email, updated_at = now();

insert into public.nexus_user_roles (user_id, role)
select id, 'user' from auth.users
on conflict (user_id) do nothing;

-- Atomic one-time bootstrap. The advisory lock prevents two simultaneous
-- requests from creating two first administrators.
create or replace function nexus_private.bootstrap_first_admin(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('nexus:first-admin-bootstrap', 0)
  );

  if exists (
    select 1 from public.nexus_user_roles where role = 'admin'
  ) then
    return false;
  end if;

  if not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'Target user does not exist';
  end if;

  insert into public.nexus_user_roles (user_id, role)
  values (p_user_id, 'admin')
  on conflict (user_id) do update
    set role = 'admin', updated_at = now();

  return true;
end;
$$;
revoke all on function nexus_private.bootstrap_first_admin(uuid) from public, anon, authenticated;
grant execute on function nexus_private.bootstrap_first_admin(uuid) to service_role;

-- Public RPC wrapper is SECURITY INVOKER and executable only by service_role.
create or replace function public.nexus_bootstrap_first_admin(p_user_id uuid)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select nexus_private.bootstrap_first_admin(p_user_id);
$$;
revoke all on function public.nexus_bootstrap_first_admin(uuid) from public, anon, authenticated;
grant execute on function public.nexus_bootstrap_first_admin(uuid) to service_role;

-- Guest research endpoint abuse control. Only the Edge Function's service role
-- can call the wrapper; raw IP addresses are never stored.
create or replace function nexus_private.consume_ai_rate_limit(p_ip_hash text, p_window_start timestamptz)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_minute_count integer;
  v_daily_count bigint;
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64 then
    return false;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_ip_hash, 1)
  );

  delete from public.nexus_ai_rate_limits
  where window_start < now() - interval '48 hours';

  insert into public.nexus_ai_rate_limits (ip_hash, window_start, request_count)
  values (p_ip_hash, p_window_start, 1)
  on conflict (ip_hash, window_start) do update
    set request_count = public.nexus_ai_rate_limits.request_count + 1
  returning request_count into v_minute_count;

  select coalesce(sum(request_count), 0)
    into v_daily_count
  from public.nexus_ai_rate_limits
  where ip_hash = p_ip_hash
    and window_start >= now() - interval '24 hours';

  return v_minute_count <= 8 and v_daily_count <= 60;
end;
$$;
revoke all on function nexus_private.consume_ai_rate_limit(text, timestamptz) from public, anon, authenticated;
grant execute on function nexus_private.consume_ai_rate_limit(text, timestamptz) to service_role;

create or replace function public.nexus_consume_ai_rate_limit(p_ip_hash text, p_window_start timestamptz)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select nexus_private.consume_ai_rate_limit(p_ip_hash, p_window_start);
$$;
revoke all on function public.nexus_consume_ai_rate_limit(text, timestamptz) from public, anon, authenticated;
grant execute on function public.nexus_consume_ai_rate_limit(text, timestamptz) to service_role;
