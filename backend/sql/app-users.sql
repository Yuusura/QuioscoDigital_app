create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(btrim(email)) > 0),
  username text not null unique check (length(btrim(username)) >= 3),
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.app_users enable row level security;

grant all privileges on table public.app_users to service_role;
