create table if not exists forge_users (
  id text primary key,
  email text,
  name text,
  image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists forge_state (
  user_id text primary key references forge_users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);
