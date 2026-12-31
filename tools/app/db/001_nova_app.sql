-- Nova and friends app: saved play of a family (lane n42-app). Plan: tools/app/PLAN-APP.md part 8.
-- Plain SQL, no secrets, safe to run twice. Made for the Supabase Postgres of the project
-- (roles anon, authenticated, service_role; auth.uid(); auth.users).
--
-- What this file makes
--   schema nova_app            three tables: family, child, session. Not exposed to the web by itself.
--   public.nova_app_*          six small doors for the device. They run with the rights of the caller
--                              (SECURITY INVOKER), so the row rules below decide, not the function.
--   nova_app.delete_my_account the only function with higher rights. Read its comment.
--
-- The laws this file keeps
--   1. A family reads and writes only its own rows (row rules on every table, forced, read AND write).
--   2. Somebody with only the public key (role anon) gets nothing at all.
--   3. No child or session is accepted before the grown-up said yes (a family row with consent).
--   4. A session is written once. It can be deleted, never changed.
--   5. Limits live here, not only in the page: 6 children, 5,000 sessions, short texts.
--   6. Deleting really deletes: rows and the account.

create schema if not exists nova_app;

-- ---------------------------------------------------------------- small checks used by the tables

-- a short list of short plain words (body parts, sticker ids). No free text.
create or replace function nova_app.ok_items(a text[], max_n int, max_len int)
returns boolean language sql immutable set search_path = '' as $$
  select a is not null
     and coalesce(array_ndims(a), 1) = 1
     and cardinality(a) <= max_n
     and not exists (select 1 from unnest(a) x
                     where x is null or char_length(x) > max_len or x !~ '^[A-Za-z0-9 _:.-]*$')
$$;

-- what a game counted: {"knees": 12, "wave": 3}. Small, flat, numbers only.
create or replace function nova_app.ok_counts(c jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select case
    when c is null or jsonb_typeof(c) <> 'object' then false
    when octet_length(c::text) >= 2048 then false
    else (select count(*) from jsonb_object_keys(c)) <= 32
     and not exists (select 1 from jsonb_each(c) e
                     where char_length(e.key) > 20
                        or e.key !~ '^[A-Za-z0-9 _:.-]*$'
                        or jsonb_typeof(e.value) <> 'number'
                        or (e.value #>> '{}')::numeric < 0
                        or (e.value #>> '{}')::numeric > 9999)
  end
$$;

-- ---------------------------------------------------------------- tables

-- one row for one grown-up account. It exists only after the grown-up said yes.
create table if not exists nova_app.family (
  owner        uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  consent_at   timestamptz not null default now(),
  consent_text text not null check (consent_text ~ '^[A-Za-z0-9 _.:-]{1,40}$'),
  cap_min      int not null default 15 check (cap_min between 0 and 120),
  rest_min     int not null default 10 check (rest_min between 1 and 120),
  sound        boolean not null default true,
  settings_at  timestamptz not null default 'epoch',  -- when a device last changed the settings (device clock)
  updated_at   timestamptz not null default now()     -- set by the database
);

-- a child is a nickname and picks. The id is made on the device. Two families may use the same id:
-- the key is (owner, id), so one family can never meet, see or block a row of another family.
create table if not exists nova_app.child (
  owner           uuid not null default auth.uid() references nova_app.family (owner) on delete cascade,
  id              uuid not null,
  nick            text not null default '' check (char_length(nick) <= 20 and nick !~ '[<>[:cntrl:]]'),
  color           text not null default 'sun' check (color in ('sun', 'mint', 'sky', 'rose', 'plum', 'leaf')),
  friend          text not null default '' check (friend ~ '^[A-Za-z0-9_.-]{0,24}$'),
  game            text not null default '' check (game ~ '^[A-Za-z0-9_.-]{0,40}$'),
  promise         text not null default '' check (char_length(promise) <= 120 and promise !~ '[<>[:cntrl:]]'),
  promise_game    text not null default '' check (promise_game ~ '^[A-Za-z0-9_.-]{0,40}$'),
  promise_at      timestamptz,
  promise_kept_at timestamptz,
  seen_stickers   text[] not null default '{}' check (nova_app.ok_items(seen_stickers, 200, 48)),
  made_at         timestamptz not null default now(),   -- when the device made the child (order on the screen)
  changed_at      timestamptz not null default now(),   -- when a device last changed it (device clock): the newer change wins
  updated_at      timestamptz not null default now(),   -- set by the database: what "changed since" looks at
  deleted_at      timestamptz,                          -- removed: the row is emptied and stays as a mark for other devices
  primary key (owner, id)
);

-- a session is written once and never changed.
create table if not exists nova_app.session (
  owner      uuid not null default auth.uid(),
  id         uuid not null,
  child_id   uuid not null,
  day        date not null,
  started_at timestamptz not null,
  minutes    numeric(5,1) not null check (minutes between 0 and 240),
  game       text not null default '' check (game ~ '^[A-Za-z0-9_.-]{0,40}$'),
  friend     text not null default '' check (friend ~ '^[A-Za-z0-9_.-]{0,24}$'),
  stars      int not null default 0 check (stars between 0 and 3),
  finished   boolean not null default false,
  won        boolean not null default false,
  practised  text[] not null default '{}' check (nova_app.ok_items(practised, 12, 20)),
  counts     jsonb not null default '{}' check (nova_app.ok_counts(counts)),
  unseen     text[] not null default '{}' check (nova_app.ok_items(unseen, 12, 20)),
  detail     boolean not null default true,
  created_at timestamptz not null default now(),        -- set by the database
  primary key (owner, id),
  -- the child of a session is a child of the SAME owner, or the row is refused
  foreign key (owner, child_id) references nova_app.child (owner, id) on delete cascade
);

create index if not exists nova_child_changed on nova_app.child (owner, updated_at);
create index if not exists nova_session_new on nova_app.session (owner, created_at, id);
create index if not exists nova_session_child on nova_app.session (owner, child_id);

-- ---------------------------------------------------------------- stamps and limits (triggers)

create or replace function nova_app.family_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.consent_at := now();                      -- the database says when the yes was given, not the device
  else
    new.owner := old.owner;
    if new.consent_text is distinct from old.consent_text then new.consent_at := now();
    else new.consent_at := old.consent_at; end if;
  end if;
  if new.settings_at > now() + interval '1 day' then new.settings_at := now() + interval '1 day'; end if;
  new.updated_at := clock_timestamp();
  return new;
end $$;

create or replace function nova_app.child_stamp() returns trigger
language plpgsql set search_path = '' as $$
declare n_live int; n_all int;
begin
  if tg_op = 'UPDATE' then
    new.owner := old.owner; new.id := old.id; new.made_at := old.made_at;
    if old.deleted_at is not null then new.deleted_at := old.deleted_at; end if;   -- removed stays removed
  else
    -- one family at a time through here, so two devices cannot slip past the limit together
    perform 1 from nova_app.family f where f.owner = new.owner for update;
    select count(*) filter (where c.deleted_at is null), count(*) into n_live, n_all
      from nova_app.child c where c.owner = new.owner;
    if n_all >= 60 or (new.deleted_at is null and n_live >= 6) then
      raise exception 'nova_app:child_limit' using errcode = 'check_violation';
    end if;
  end if;
  if new.changed_at > now() + interval '1 day' then new.changed_at := now() + interval '1 day'; end if;
  if new.deleted_at > now() + interval '1 day' then new.deleted_at := now() + interval '1 day'; end if;
  if new.deleted_at is not null then               -- a removed child keeps nothing but its id
    new.nick := ''; new.friend := ''; new.game := ''; new.promise := ''; new.promise_game := '';
    new.promise_at := null; new.promise_kept_at := null; new.seen_stickers := '{}';
  end if;
  new.updated_at := clock_timestamp();
  return new;
end $$;

-- when a child is removed, its sessions go at that moment
create or replace function nova_app.child_removed() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.deleted_at is not null and old.deleted_at is null then
    delete from nova_app.session s where s.owner = new.owner and s.child_id = new.id;
  end if;
  return null;
end $$;

create or replace function nova_app.session_stamp() returns trigger
language plpgsql set search_path = '' as $$
declare gone boolean; n int;
begin
  if tg_op = 'UPDATE' then
    raise exception 'nova_app:session_is_written_once' using errcode = 'check_violation';
  end if;
  perform 1 from nova_app.family f where f.owner = new.owner for update;
  select c.deleted_at is not null into gone from nova_app.child c where c.owner = new.owner and c.id = new.child_id;
  if not found then raise exception 'nova_app:no_child' using errcode = 'foreign_key_violation'; end if;
  if gone then raise exception 'nova_app:child_removed' using errcode = 'check_violation'; end if;
  select count(*) into n from nova_app.session s where s.owner = new.owner;
  if n >= 5000 then raise exception 'nova_app:session_limit' using errcode = 'check_violation'; end if;
  new.created_at := clock_timestamp();
  return new;
end $$;

create or replace trigger nova_family_stamp before insert or update on nova_app.family
  for each row execute function nova_app.family_stamp();
create or replace trigger nova_child_stamp before insert or update on nova_app.child
  for each row execute function nova_app.child_stamp();
create or replace trigger nova_child_removed after update on nova_app.child
  for each row execute function nova_app.child_removed();
create or replace trigger nova_session_stamp before insert or update on nova_app.session
  for each row execute function nova_app.session_stamp();

-- ---------------------------------------------------------------- row rules

alter table nova_app.family  enable row level security;
alter table nova_app.child   enable row level security;
alter table nova_app.session enable row level security;
alter table nova_app.family  force row level security;
alter table nova_app.child   force row level security;
alter table nova_app.session force row level security;

drop policy if exists nova_family_select on nova_app.family;
drop policy if exists nova_family_insert on nova_app.family;
drop policy if exists nova_family_update on nova_app.family;
drop policy if exists nova_family_delete on nova_app.family;
create policy nova_family_select on nova_app.family for select to authenticated using (owner = (select auth.uid()));
create policy nova_family_insert on nova_app.family for insert to authenticated with check (owner = (select auth.uid()));
create policy nova_family_update on nova_app.family for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy nova_family_delete on nova_app.family for delete to authenticated using (owner = (select auth.uid()));

drop policy if exists nova_child_select on nova_app.child;
drop policy if exists nova_child_insert on nova_app.child;
drop policy if exists nova_child_update on nova_app.child;
drop policy if exists nova_child_delete on nova_app.child;
create policy nova_child_select on nova_app.child for select to authenticated using (owner = (select auth.uid()));
create policy nova_child_insert on nova_app.child for insert to authenticated with check (owner = (select auth.uid()));
create policy nova_child_update on nova_app.child for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy nova_child_delete on nova_app.child for delete to authenticated using (owner = (select auth.uid()));

-- session: read, add, delete. There is no rule for UPDATE and no right for it either.
drop policy if exists nova_session_select on nova_app.session;
drop policy if exists nova_session_insert on nova_app.session;
drop policy if exists nova_session_delete on nova_app.session;
create policy nova_session_select on nova_app.session for select to authenticated using (owner = (select auth.uid()));
create policy nova_session_insert on nova_app.session for insert to authenticated with check (owner = (select auth.uid()));
create policy nova_session_delete on nova_app.session for delete to authenticated using (owner = (select auth.uid()));

-- ---------------------------------------------------------------- rights: take everything away, then give the least

revoke all on schema nova_app from public, anon, authenticated, service_role;
revoke all on all tables in schema nova_app from public, anon, authenticated, service_role;
revoke all on all functions in schema nova_app from public, anon, authenticated, service_role;

grant usage on schema nova_app to authenticated;
grant select, insert, delete on nova_app.family, nova_app.child, nova_app.session to authenticated;
grant update (consent_text, cap_min, rest_min, sound, settings_at) on nova_app.family to authenticated;
grant update (nick, color, friend, game, promise, promise_game, promise_at, promise_kept_at,
              seen_stickers, changed_at, deleted_at) on nova_app.child to authenticated;
-- no update right on nova_app.session at all
grant execute on function nova_app.ok_items(text[], int, int), nova_app.ok_counts(jsonb) to authenticated;

-- ---------------------------------------------------------------- the one function with higher rights

-- RISK, read before changing: this function runs with the rights of the role that made it (SECURITY
-- DEFINER), because a signed-in grown-up has no right on auth.users. It takes NO argument. It deletes
-- one row only: the account whose id is auth.uid(), the id inside the caller's own verified sign-in
-- token. So a caller can only ever delete their own account, never another one. The search path is
-- fixed to nothing, so no object with a planted name can be picked up. Keep it that way:
--   never add an argument, never build SQL from text here, never widen the WHERE.
-- If the account row cannot be deleted (rights missing on this database, or it is already gone) the
-- function raises, and the whole "delete everything" is rolled back: never rows gone but account left.
-- Deleting the account also removes the family rows through "on delete cascade" (belt and braces).
create or replace function nova_app.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  delete from auth.users u where u.id = uid;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'nova_app:account_not_deleted'; end if;
end $$;
revoke all on function nova_app.delete_my_account() from public, anon, authenticated, service_role;
grant execute on function nova_app.delete_my_account() to authenticated;

-- ---------------------------------------------------------------- the doors for the device (public.nova_app_*)
-- All run as the caller. Nobody can pass an owner: the owner is always auth.uid().

-- what the account holds, in numbers. Sends no play.
create or replace function public.nova_app_status() returns jsonb
language plpgsql set search_path = '' as $$
declare uid uuid := auth.uid(); f nova_app.family;
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  select * into f from nova_app.family where owner = uid;
  return jsonb_build_object(
    'server_time', clock_timestamp(),
    'consent', f.owner is not null,
    'consent_at', f.consent_at,
    'consent_text', f.consent_text,
    'children', (select count(*) from nova_app.child c where c.owner = uid and c.deleted_at is null),
    'sessions', (select count(*) from nova_app.session s where s.owner = uid));
end $$;

-- the grown-up's yes. Makes the family row. Without it nothing else is accepted.
create or replace function public.nova_app_consent(text_version text) returns jsonb
language plpgsql set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  if text_version is null or text_version !~ '^[A-Za-z0-9 _.:-]{1,40}$' then
    raise exception 'nova_app:bad_text_version' using errcode = '22023';
  end if;
  begin
    insert into nova_app.family (owner, consent_text) values (uid, text_version)
    on conflict (owner) do update set consent_text = excluded.consent_text
      where nova_app.family.consent_text is distinct from excluded.consent_text;
  exception when foreign_key_violation then
    raise exception 'nova_app:no_account';      -- the account was deleted; an old token cannot bring it back
  end;
  return public.nova_app_status();
end $$;

-- the device sends what changed. Every row is checked by the table rules. A bad row is refused alone
-- and named in the answer; the good rows are kept.
--   payload = { settings: {cap_min, rest_min, sound, settings_at},
--               children: [ {id, nick, color, friend, game, promise, promise_game, promise_at,
--                            promise_kept_at, seen_stickers, made_at, changed_at, deleted_at} ],
--               sessions: [ {id, child_id, day, started_at, minutes, game, friend, stars, finished,
--                            won, practised, counts, unseen, detail} ],
--               gone_sessions: [id] }
--   answer  = { server_time, settings: 'applied'|'same'|'stale'|'invalid'|null,
--               children: {id: 'applied'|'same'|'stale'|'removed'|'child_limit'|'invalid'},
--               sessions: {added, known, rejected: {id: reason}}, gone: n }
create or replace function public.nova_app_push(payload jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  uid uuid := auth.uid();
  fam nova_app.family;
  s jsonb; r jsonb; cur nova_app.child;
  t timestamptz; del timestamptz; cid uuid; sid uuid; key text; why text;
  st_settings text := null;
  st_children jsonb := '{}';
  rejected jsonb := '{}';
  n_added int := 0; n_known int := 0; n_gone int := 0; n int;
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  if payload is null or jsonb_typeof(payload) <> 'object' or octet_length(payload::text) > 600000
     or jsonb_typeof(coalesce(payload -> 'children', '[]')) <> 'array'
     or jsonb_typeof(coalesce(payload -> 'sessions', '[]')) <> 'array'
     or jsonb_typeof(coalesce(payload -> 'gone_sessions', '[]')) <> 'array'
     or jsonb_array_length(coalesce(payload -> 'children', '[]')) > 60
     or jsonb_array_length(coalesce(payload -> 'sessions', '[]')) > 500
     or jsonb_array_length(coalesce(payload -> 'gone_sessions', '[]')) > 5000 then
    raise exception 'nova_app:bad_payload' using errcode = '22023';
  end if;

  select * into fam from nova_app.family where owner = uid for update;
  if not found then raise exception 'nova_app:no_consent'; end if;

  -- settings: the newer change wins
  s := payload -> 'settings';
  if s is not null and jsonb_typeof(s) = 'object' then
    begin
      t := (s ->> 'settings_at')::timestamptz;
      if t is null then st_settings := 'invalid';
      elsif t > fam.settings_at then
        update nova_app.family set
          cap_min = coalesce((s ->> 'cap_min')::int, cap_min),
          rest_min = coalesce((s ->> 'rest_min')::int, rest_min),
          sound = coalesce((s ->> 'sound')::boolean, sound),
          settings_at = t
        where owner = uid;
        st_settings := 'applied';
      elsif t = fam.settings_at then st_settings := 'same';
      else st_settings := 'stale';
      end if;
    exception when data_exception or integrity_constraint_violation then st_settings := 'invalid';
    end;
  end if;

  -- children: the newer change wins; a removed child stays removed
  for r in select * from jsonb_array_elements(coalesce(payload -> 'children', '[]')) loop
    key := left(coalesce(r ->> 'id', ''), 40);
    begin
      cid := (r ->> 'id')::uuid;
      t := coalesce((r ->> 'changed_at')::timestamptz, now());
      del := (r ->> 'deleted_at')::timestamptz;
      select * into cur from nova_app.child where owner = uid and id = cid for update;
      if not found and del is not null then
        why := 'same';                             -- removed before the database ever saw it: nothing to keep
      elsif not found then
        insert into nova_app.child (owner, id, nick, color, friend, game, promise, promise_game, promise_at,
                                    promise_kept_at, seen_stickers, made_at, changed_at, deleted_at)
        values (uid, cid, coalesce(r ->> 'nick', ''), coalesce(r ->> 'color', 'sun'), coalesce(r ->> 'friend', ''),
                coalesce(r ->> 'game', ''), coalesce(r ->> 'promise', ''), coalesce(r ->> 'promise_game', ''),
                (r ->> 'promise_at')::timestamptz, (r ->> 'promise_kept_at')::timestamptz,
                array(select jsonb_array_elements_text(coalesce(nullif(r -> 'seen_stickers', 'null'), '[]'))),
                coalesce((r ->> 'made_at')::timestamptz, now()), t, del);
        why := 'applied';
      elsif cur.deleted_at is not null then
        why := case when del is not null then 'same' else 'removed' end;
      elsif del is not null then
        update nova_app.child set deleted_at = del, changed_at = greatest(t, changed_at) where owner = uid and id = cid;
        why := 'applied';
      elsif t > cur.changed_at then
        update nova_app.child set
          nick = coalesce(r ->> 'nick', ''), color = coalesce(r ->> 'color', 'sun'), friend = coalesce(r ->> 'friend', ''),
          game = coalesce(r ->> 'game', ''), promise = coalesce(r ->> 'promise', ''),
          promise_game = coalesce(r ->> 'promise_game', ''),
          promise_at = (r ->> 'promise_at')::timestamptz, promise_kept_at = (r ->> 'promise_kept_at')::timestamptz,
          seen_stickers = array(select jsonb_array_elements_text(coalesce(nullif(r -> 'seen_stickers', 'null'), '[]'))),
          changed_at = t
        where owner = uid and id = cid;
        why := 'applied';
      elsif t = cur.changed_at then why := 'same';
      else why := 'stale';
      end if;
    exception when data_exception or integrity_constraint_violation then
      why := case when sqlerrm like 'nova_app:%' then substr(sqlerrm, 10) else 'invalid' end;
    end;
    st_children := st_children || jsonb_build_object(key, why);
  end loop;

  -- sessions that were removed on the device
  begin
    delete from nova_app.session
     where owner = uid
       and id in (select x::uuid from jsonb_array_elements_text(coalesce(payload -> 'gone_sessions', '[]')) x);
    get diagnostics n_gone = row_count;
  exception when data_exception then n_gone := 0;
  end;

  -- new sessions: written once. One that is already there is left as it is.
  for r in select * from jsonb_array_elements(coalesce(payload -> 'sessions', '[]')) loop
    key := left(coalesce(r ->> 'id', ''), 40);
    begin
      sid := (r ->> 'id')::uuid;
      if exists (select 1 from nova_app.session where owner = uid and id = sid) then
        n_known := n_known + 1;
      else
        insert into nova_app.session (owner, id, child_id, day, started_at, minutes, game, friend, stars,
                                      finished, won, practised, counts, unseen, detail)
        values (uid, sid, (r ->> 'child_id')::uuid, (r ->> 'day')::date, (r ->> 'started_at')::timestamptz,
                (r ->> 'minutes')::numeric, coalesce(r ->> 'game', ''), coalesce(r ->> 'friend', ''),
                coalesce((r ->> 'stars')::int, 0), coalesce((r ->> 'finished')::boolean, false),
                coalesce((r ->> 'won')::boolean, false),
                array(select jsonb_array_elements_text(coalesce(nullif(r -> 'practised', 'null'), '[]'))),
                coalesce(nullif(r -> 'counts', 'null'), '{}'),
                array(select jsonb_array_elements_text(coalesce(nullif(r -> 'unseen', 'null'), '[]'))),
                coalesce((r ->> 'detail')::boolean, true))
        on conflict (owner, id) do nothing;
        get diagnostics n = row_count;
        if n = 1 then n_added := n_added + 1; else n_known := n_known + 1; end if;
      end if;
    exception when data_exception or integrity_constraint_violation then
      why := case when sqlerrm like 'nova_app:%' then substr(sqlerrm, 10)
                  when sqlstate = '23503' then 'no_child' else 'invalid' end;
      rejected := rejected || jsonb_build_object(key, why);
    end;
  end loop;

  return jsonb_build_object(
    'server_time', clock_timestamp(),
    'settings', st_settings,
    'children', st_children,
    'sessions', jsonb_build_object('added', n_added, 'known', n_known, 'rejected', rejected),
    'gone', n_gone);
end $$;

-- the device asks what changed since its last visit. "since" is the "cursor" of the answer before,
-- so only the clock of the database is used, never the clock of a device.
-- Many sessions come in pages: when "more" is true, ask again with after_at and after_id from "next".
create or replace function public.nova_app_pull(since timestamptz default null, after_at timestamptz default null,
                                               after_id uuid default null, max_rows int default 500) returns jsonb
language plpgsql set search_path = '' as $$
declare
  uid uuid := auth.uid();
  f nova_app.family;
  lim int := greatest(1, least(coalesce(max_rows, 500), 1000));
  kids jsonb := '[]'; sess jsonb; n int; last_row jsonb;
  -- a little back in time, so a row that was being written while we looked is seen next time
  cur timestamptz := clock_timestamp() - interval '10 seconds';
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  select * into f from nova_app.family where owner = uid;
  if not found then
    return jsonb_build_object('server_time', clock_timestamp(), 'cursor', null, 'family', null,
                              'children', '[]'::jsonb, 'sessions', '[]'::jsonb, 'more', false, 'next', null);
  end if;
  if after_at is null then
    select coalesce(jsonb_agg(to_jsonb(c) - 'owner' order by c.made_at, c.id), '[]') into kids
      from nova_app.child c where c.owner = uid and (since is null or c.updated_at > since);
  end if;
  select coalesce(jsonb_agg(to_jsonb(x) - 'owner' order by x.created_at, x.id), '[]'), count(*) into sess, n
    from (select * from nova_app.session s
           where s.owner = uid and (since is null or s.created_at > since)
             and (after_at is null or (s.created_at, s.id) > (after_at, coalesce(after_id, '00000000-0000-0000-0000-000000000000')))
           order by s.created_at, s.id limit lim + 1) x;
  if n > lim then sess := sess - lim; end if;   -- drop the one extra row that only said "there is more"
  last_row := sess -> -1;
  return jsonb_build_object(
    'server_time', clock_timestamp(),
    'cursor', cur,
    'family', jsonb_build_object('consent_at', f.consent_at, 'consent_text', f.consent_text, 'cap_min', f.cap_min,
                                 'rest_min', f.rest_min, 'sound', f.sound, 'settings_at', f.settings_at),
    'children', kids,
    'sessions', sess,
    'more', n > lim,
    'next', case when n > lim then jsonb_build_object('after_at', last_row -> 'created_at', 'after_id', last_row -> 'id') end);
end $$;

-- everything the account holds, as one document
create or replace function public.nova_app_export() returns jsonb
language plpgsql set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  return jsonb_build_object(
    'app', 'Nova and friends',
    'made', clock_timestamp(),
    'note', 'Everything the account keeps in the database. Removed children are marks with no name.',
    'family', (select to_jsonb(f) - 'owner' from nova_app.family f where f.owner = uid),
    'children', (select coalesce(jsonb_agg(to_jsonb(c) - 'owner' order by c.made_at, c.id), '[]') from nova_app.child c where c.owner = uid),
    'sessions', (select coalesce(jsonb_agg(to_jsonb(s) - 'owner' order by s.started_at, s.id), '[]') from nova_app.session s where s.owner = uid));
end $$;

-- deletes every row of the caller and then the caller's account. All or nothing.
create or replace function public.nova_app_delete_everything() returns jsonb
language plpgsql set search_path = '' as $$
declare uid uuid := auth.uid(); n_s int; n_c int; n_f int;
begin
  if uid is null then raise exception 'nova_app:not_signed_in' using errcode = '42501'; end if;
  delete from nova_app.session where owner = uid; get diagnostics n_s = row_count;
  delete from nova_app.child where owner = uid;   get diagnostics n_c = row_count;
  delete from nova_app.family where owner = uid;  get diagnostics n_f = row_count;
  perform nova_app.delete_my_account();
  return jsonb_build_object('deleted', true, 'sessions', n_s, 'children', n_c, 'family', n_f, 'account', 1);
end $$;

-- Functions in "public" are open to everybody by default, and this project also gives new public
-- functions to anon by a default rule. So: take all away, then give to signed-in grown-ups only.
revoke all on function public.nova_app_status() from public, anon, authenticated, service_role;
revoke all on function public.nova_app_consent(text) from public, anon, authenticated, service_role;
revoke all on function public.nova_app_push(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.nova_app_pull(timestamptz, timestamptz, uuid, int) from public, anon, authenticated, service_role;
revoke all on function public.nova_app_export() from public, anon, authenticated, service_role;
revoke all on function public.nova_app_delete_everything() from public, anon, authenticated, service_role;
grant execute on function public.nova_app_status() to authenticated;
grant execute on function public.nova_app_consent(text) to authenticated;
grant execute on function public.nova_app_push(jsonb) to authenticated;
grant execute on function public.nova_app_pull(timestamptz, timestamptz, uuid, int) to authenticated;
grant execute on function public.nova_app_export() to authenticated;
grant execute on function public.nova_app_delete_everything() to authenticated;

-- A check for the person who runs this file. It changes nothing.
do $$
declare can_delete boolean; rls boolean; bypass boolean;
begin
  select has_table_privilege(current_user, 'auth.users', 'delete') into can_delete;
  select c.relrowsecurity into rls from pg_catalog.pg_class c where c.oid = 'auth.users'::regclass;
  select r.rolbypassrls or r.rolsuper into bypass from pg_catalog.pg_roles r where r.rolname = current_user;
  if not can_delete then
    raise warning 'nova_app: the role % may not delete from auth.users. "Delete everything" will refuse (nothing is half deleted) until that right exists.', current_user;
  elsif rls and not bypass then
    raise warning 'nova_app: auth.users has row rules and the role % does not pass them. "Delete everything" will refuse until that is solved.', current_user;
  else
    raise notice 'nova_app: ready. The role % can delete an account row, so "delete everything" can work.', current_user;
  end if;
end $$;

-- tell the web door of the database that there are new functions (harmless when nobody listens)
notify pgrst, 'reload schema';
