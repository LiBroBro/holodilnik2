-- «Что в холодильнике?» — схема БД (Supabase / PostgreSQL)
create extension if not exists "pgcrypto";

create table if not exists app_users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  password_hash text not null,
  name          text not null default 'Гость',
  created_at    timestamptz not null default now()
);

create table if not exists app_sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references app_users(id) on delete cascade,
  token         text not null unique,
  device_id     text not null,
  device_name   text not null default 'Устройство',
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  revoked_at    timestamptz,
  revoke_reason text
);

-- Ключевое ограничение: у пользователя не может быть двух активных сессий.
create unique index if not exists app_sessions_one_active
  on app_sessions(user_id) where is_active;

create index if not exists app_sessions_token_idx on app_sessions(token);
create index if not exists app_sessions_user_idx  on app_sessions(user_id);

create table if not exists app_recipes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references app_users(id) on delete cascade,
  title       text not null,
  emoji       text not null default '🍽️',
  category    text not null default 'Ужин',
  status      text not null default 'planned',
  priority    text not null default 'normal',
  minutes     int  not null default 20,
  difficulty  text not null default 'Легко',
  servings    int  not null default 2,
  ingredients jsonb not null default '[]'::jsonb,
  steps       jsonb not null default '[]'::jsonb,
  notes       text not null default '',
  favorite    boolean not null default false,
  position    int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists app_recipes_user_idx on app_recipes(user_id, position);

create table if not exists app_notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references app_users(id) on delete cascade,
  title      text not null,
  body       text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_notes_user_idx on app_notes(user_id, created_at desc);

create table if not exists app_fridge (
  user_id    uuid primary key references app_users(id) on delete cascade,
  products   jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Весь доступ идёт через backend с service_role-ключом.
-- Прямой доступ из браузера/приложения к таблицам запрещён.
alter table app_users    enable row level security;
alter table app_sessions enable row level security;
alter table app_recipes  enable row level security;
alter table app_notes    enable row level security;
alter table app_fridge   enable row level security;

drop policy if exists deny_all_users    on app_users;
drop policy if exists deny_all_sessions on app_sessions;
drop policy if exists deny_all_recipes  on app_recipes;
drop policy if exists deny_all_notes    on app_notes;
drop policy if exists deny_all_fridge   on app_fridge;

create policy deny_all_users    on app_users    for all to anon, authenticated using (false) with check (false);
create policy deny_all_sessions on app_sessions for all to anon, authenticated using (false) with check (false);
create policy deny_all_recipes  on app_recipes  for all to anon, authenticated using (false) with check (false);
create policy deny_all_notes    on app_notes    for all to anon, authenticated using (false) with check (false);
create policy deny_all_fridge   on app_fridge   for all to anon, authenticated using (false) with check (false);