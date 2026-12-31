-- LOCAL STAND-IN ONLY. Never run this on the live database.
-- The smallest shapes of a Supabase project that tools/app/db/*.sql and public/app/sync.js need:
-- the roles, schema auth with users and refresh tokens, auth.uid(), and the default rights that the
-- real service gives in schema public (so the test proves that our own "revoke" lines work).
-- Run by the cluster's superuser (supabase_admin). The roles are made by pg.cjs before this file.

create schema if not exists auth authorization supabase_auth_admin;
grant usage on schema auth to anon, authenticated, service_role, postgres;

create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  encrypted_password text,
  email_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);
create table if not exists auth.refresh_tokens (
  token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists auth.one_time_tokens (
  token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  redirect_to text,
  expires_at timestamptz not null,
  used boolean not null default false
);
alter table auth.users owner to supabase_auth_admin;
alter table auth.refresh_tokens owner to supabase_auth_admin;
alter table auth.one_time_tokens owner to supabase_auth_admin;
-- like the real service: row rules are on, with no rule, so only roles that pass row rules get in
alter table auth.users enable row level security;
alter table auth.refresh_tokens enable row level security;
alter table auth.one_time_tokens enable row level security;
-- the role "postgres" is what the owner's SQL editor uses on the real service
grant all on all tables in schema auth to postgres;

create or replace function auth.uid() returns uuid language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid
$$;
create or replace function auth.role() returns text language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'))::text
$$;
alter function auth.uid() owner to supabase_auth_admin;
alter function auth.role() owner to supabase_auth_admin;
grant execute on function auth.uid(), auth.role() to public;

grant usage on schema public to anon, authenticated, service_role;
grant all on schema public to postgres;
-- the real service gives every new table and function in public to these three roles
alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on sequences to anon, authenticated, service_role;
