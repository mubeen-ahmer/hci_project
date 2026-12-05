-- talkboard/supabase/03_functions.sql
-- Run 3rd. Server-side functions the app calls: save_boards, set_pin, verify_pin, weekly_usage.

-- ---------- save_boards: validates and replaces the signed-in user's boards in one transaction ----------
create or replace function public.save_boards(p_boards jsonb)
returns void
language plpgsql security definer set search_path = public as $$
declare
  uid  uuid := auth.uid();
  b    jsonb;
  s    jsonb;
  bpos int := 0;
  spos int;
begin
  if uid is null then raise exception 'NOT_SIGNED_IN' using errcode = '28000'; end if;
  if p_boards is null or jsonb_typeof(p_boards) <> 'array' then raise exception 'INVALID_DATA'; end if;
  if jsonb_array_length(p_boards) > 12 then raise exception 'BOARD_LIMIT'; end if;

  delete from public.boards where user_id = uid; -- symbols go with them (cascade)

  for b in select value from jsonb_array_elements(p_boards) loop
    if jsonb_array_length(coalesce(b -> 'symbols', '[]'::jsonb)) > 24 then raise exception 'SYMBOL_LIMIT'; end if;

    insert into public.boards (id, user_id, key, name_en, name_ur, context, kind, position)
    values ((b ->> 'id')::uuid, uid, b ->> 'key', b ->> 'nameEn', b ->> 'nameUr', b ->> 'context', b ->> 'kind', bpos);

    spos := 0;
    for s in select value from jsonb_array_elements(coalesce(b -> 'symbols', '[]'::jsonb)) loop
      -- a photo path must live inside the user's own storage folder
      if (s ->> 'imagePath') is not null and (s ->> 'imagePath') not like (uid::text || '/%') then
        raise exception 'INVALID_IMAGE';
      end if;

      insert into public.symbols (id, board_id, user_id, label_en, label_ur, phrase_en, phrase_ur, icon, image_path, opens_board, position)
      values (
        (s ->> 'id')::uuid, (b ->> 'id')::uuid, uid,
        s ->> 'labelEn', s ->> 'labelUr',
        nullif(s ->> 'phraseEn', ''), nullif(s ->> 'phraseUr', ''),
        coalesce(nullif(s ->> 'icon', ''), 'dots'), s ->> 'imagePath', nullif(s ->> 'opensBoard', ''), spos
      );
      spos := spos + 1;
    end loop;
    bpos := bpos + 1;
  end loop;
end $$;

-- ---------- set_pin: only allowed while no PIN exists yet ----------
create or replace function public.set_pin(p_pin text)
returns void
language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NOT_SIGNED_IN' using errcode = '28000'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'INVALID_PIN'; end if;
  if exists (select 1 from public.pin_codes where user_id = uid) then raise exception 'PIN_EXISTS'; end if;

  insert into public.pin_codes (user_id, pin_hash) values (uid, crypt(p_pin, gen_salt('bf')));
  update public.profiles set has_pin = true where id = uid;
end $$;

-- ---------- verify_pin: 5 wrong tries lock the PIN for 30 seconds ----------
create or replace function public.verify_pin(p_pin text)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  uid          uuid := auth.uid();
  rec          public.pin_codes%rowtype;
  max_attempts constant int := 5;
begin
  if uid is null then raise exception 'NOT_SIGNED_IN' using errcode = '28000'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'INVALID_PIN'; end if;

  select * into rec from public.pin_codes where user_id = uid for update;
  if not found then raise exception 'NO_PIN'; end if;

  if rec.locked_until is not null and rec.locked_until > now() then
    return jsonb_build_object('ok', false, 'attempts_left', 0,
      'locked_seconds', ceil(extract(epoch from (rec.locked_until - now())))::int);
  end if;

  if rec.pin_hash = crypt(p_pin, rec.pin_hash) then
    update public.pin_codes set attempts = 0, locked_until = null where user_id = uid;
    return jsonb_build_object('ok', true, 'attempts_left', max_attempts, 'locked_seconds', 0);
  end if;

  rec.attempts := rec.attempts + 1;
  if rec.attempts >= max_attempts then
    update public.pin_codes set attempts = 0, locked_until = now() + interval '30 seconds' where user_id = uid;
    return jsonb_build_object('ok', false, 'attempts_left', 0, 'locked_seconds', 30);
  end if;

  update public.pin_codes set attempts = rec.attempts where user_id = uid;
  return jsonb_build_object('ok', false, 'attempts_left', max_attempts - rec.attempts, 'locked_seconds', 0);
end $$;

-- ---------- weekly_usage: most-used symbols for one Monday-to-Sunday week ----------
create or replace function public.weekly_usage(p_week_start date, p_tz text default 'UTC')
returns table (label_en text, label_ur text, uses bigint)
language sql stable security invoker set search_path = public as $$
  select e.symbol_label, max(e.symbol_label_ur), count(*)
  from public.usage_events e
  where e.user_id = auth.uid()
    and (e.spoken_at at time zone p_tz)::date >= p_week_start
    and (e.spoken_at at time zone p_tz)::date <  p_week_start + 7
  group by e.symbol_label
  order by count(*) desc, e.symbol_label
  limit 50;
$$;

-- Only signed-in users may call these
revoke all on function public.save_boards(jsonb)        from public, anon;
revoke all on function public.set_pin(text)             from public, anon;
revoke all on function public.verify_pin(text)          from public, anon;
revoke all on function public.weekly_usage(date, text)  from public, anon;
grant execute on function public.save_boards(jsonb)       to authenticated;
grant execute on function public.set_pin(text)            to authenticated;
grant execute on function public.verify_pin(text)         to authenticated;
grant execute on function public.weekly_usage(date, text) to authenticated;
