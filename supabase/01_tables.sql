-- talkboard/supabase/01_tables.sql
-- Run 1st in Supabase > SQL Editor. Creates the tables, the "new user -> profile" trigger and indexes.

create extension if not exists pgcrypto with schema extensions;

-- One row per account (created automatically when someone signs up)
create table if not exists public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  display_name   varchar(30)   not null default '',
  role           text          not null default 'caregiver' check (role in ('caregiver', 'user')),
  age_group      text          not null default 'child'     check (age_group in ('child', 'adult')),
  language       text          not null default 'en'        check (language in ('en', 'ur')),
  high_contrast  boolean       not null default false,
  button_scale   numeric(3, 2) not null default 1.00 check (button_scale between 1.00 and 1.50),
  has_pin        boolean       not null default false,
  setup_complete boolean       not null default false,
  created_at     timestamptz   not null default now(),
  updated_at     timestamptz   not null default now()
);

-- Caregiver PIN hashes live in their own table that the app can never read directly
create table if not exists public.pin_codes (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  pin_hash     text not null,
  attempts     int  not null default 0,
  locked_until timestamptz
);

create table if not exists public.calibration_results (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  accuracy     int  not null check (accuracy between 0 and 100),
  avg_ms       int  not null check (avg_ms >= 0),
  misses       int  not null default 0 check (misses >= 0),
  button_scale numeric(3, 2) not null check (button_scale between 1.00 and 1.50),
  created_at   timestamptz not null default now()
);

create table if not exists public.boards (
  id       uuid primary key,
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key      text not null check (key ~ '^[a-z0-9-]{1,40}$'),
  name_en  text not null check (char_length(name_en) between 1 and 40),
  name_ur  text not null check (char_length(name_ur) between 1 and 40),
  context  text not null check (context in ('home', 'hospital', 'school', 'market')),
  kind     text not null check (kind in ('main', 'sub')),
  position int  not null default 0,
  unique (user_id, key)
);

create table if not exists public.symbols (
  id          uuid primary key,
  board_id    uuid not null references public.boards (id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label_en    text not null check (char_length(label_en) between 1 and 30),
  label_ur    text not null check (char_length(label_ur) between 1 and 30),
  phrase_en   text check (char_length(phrase_en) <= 80),
  phrase_ur   text check (char_length(phrase_ur) <= 80),
  icon        text not null default 'dots' check (char_length(icon) <= 24),
  image_path  text,
  opens_board text,
  position    int  not null default 0
);

create table if not exists public.usage_events (
  id              bigint generated always as identity primary key,
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  symbol_label    text not null check (char_length(symbol_label) between 1 and 60),
  symbol_label_ur text check (char_length(symbol_label_ur) <= 60),
  spoken_at       timestamptz not null default now()
);

create index if not exists usage_events_user_time on public.usage_events (user_id, spoken_at);
create index if not exists symbols_board on public.symbols (board_id);
create index if not exists boards_user on public.boards (user_id);

-- Keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- New sign-up -> empty profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
