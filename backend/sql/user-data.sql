create table if not exists public.user_preferences (
  user_id text primary key,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_favorite_newspapers (
  user_id text not null,
  newspaper_name text not null check (length(btrim(newspaper_name)) > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, newspaper_name)
);

alter table public.user_preferences enable row level security;
alter table public.user_favorite_newspapers enable row level security;

grant all privileges on table
  public.user_preferences,
  public.user_favorite_newspapers
to service_role;

notify pgrst, 'reload schema';
