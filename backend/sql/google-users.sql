create table if not exists public.google_users (
  google_user_id text primary key check (length(btrim(google_user_id)) > 0),
  email text not null check (length(btrim(email)) > 0),
  full_name text not null default '',
  first_login_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

alter table public.google_users enable row level security;

revoke all on table public.google_users from anon, authenticated;
grant all privileges on table public.google_users to service_role;
