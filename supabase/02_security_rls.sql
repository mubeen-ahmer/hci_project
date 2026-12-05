-- talkboard/supabase/02_security_rls.sql
-- Run 2nd. Row Level Security: every person can only ever see and change their own rows.

alter table public.profiles            enable row level security;
alter table public.pin_codes           enable row level security;
alter table public.calibration_results enable row level security;
alter table public.boards              enable row level security;
alter table public.symbols             enable row level security;
alter table public.usage_events        enable row level security;

-- profiles: read own, create own (id only), update only the safe columns
drop policy if exists "profiles select own" on public.profiles;
drop policy if exists "profiles insert own" on public.profiles;
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles select own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

revoke insert, update on public.profiles from authenticated, anon;
grant insert (id) on public.profiles to authenticated;
grant update (display_name, role, age_group, language, high_contrast, button_scale, setup_complete)
  on public.profiles to authenticated;

-- pin_codes: no policies at all = the app can never read or write it (only the PIN functions can)
revoke all on public.pin_codes from authenticated, anon;

-- calibration_results: read and add own
drop policy if exists "calibration select own" on public.calibration_results;
drop policy if exists "calibration insert own" on public.calibration_results;
create policy "calibration select own" on public.calibration_results for select to authenticated using (user_id = auth.uid());
create policy "calibration insert own" on public.calibration_results for insert to authenticated with check (user_id = auth.uid());
revoke update, delete on public.calibration_results from authenticated, anon;

-- boards + symbols: read own only. All writes go through save_boards() so they are validated on the server.
drop policy if exists "boards select own" on public.boards;
drop policy if exists "symbols select own" on public.symbols;
create policy "boards select own" on public.boards for select to authenticated using (user_id = auth.uid());
create policy "symbols select own" on public.symbols for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.boards, public.symbols from authenticated, anon;

-- usage_events: read and add own
drop policy if exists "usage select own" on public.usage_events;
drop policy if exists "usage insert own" on public.usage_events;
create policy "usage select own" on public.usage_events for select to authenticated using (user_id = auth.uid());
create policy "usage insert own" on public.usage_events for insert to authenticated with check (user_id = auth.uid());
revoke update, delete on public.usage_events from authenticated, anon;
