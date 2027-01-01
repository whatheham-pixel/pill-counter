-- Who may use the web page: Shopee accounts that bought a counting tray (Supabase project pill-counter).
-- Nothing is readable from outside; the pages and the Chrome helper may only call the functions at the end.
drop function if exists public.serial_login(text, text, text, boolean), public.serial_check(text, text), public.admin_setup(text, text), public.admin_login(text), public.admin_logout(text), public.admin_list(text, text, text, int), public.admin_one(text, bigint), public.admin_log(text, int), public.admin_give(text, text, text, int, boolean), public.admin_save(text, bigint, text, text), public.admin_do(text, bigint, text), public.ping();
drop schema if exists private cascade;
create schema private; revoke all on schema private from public, anon, authenticated;

create table private.people (
  id bigint generated always as identity primary key, account text not null unique check (account = lower(account) and length(account) between 1 and 60),
  extra int not null default 0 check (extra between 0 and 50), -- devices given by hand, on top of the trays bought
  note text not null default '', made_at timestamptz not null default now(), by_hand boolean not null default false, off_at timestamptz,
  switches int not null default 0, cool_until timestamptz, seen_at timestamptz
);
create table private.orders (sn text primary key, person_id bigint not null references private.people (id) on delete cascade, qty int not null, status text not null, good boolean not null, day date, seen_at timestamptz not null default now());
create index on private.orders (person_id);
create table private.devices (id bigint generated always as identity primary key, person_id bigint not null references private.people (id) on delete cascade, device text not null, name text not null default '', at timestamptz not null default now(), seen_at timestamptz not null default now(), unique (person_id, device)); -- device: a hash of the random mark kept in that browser
create table private.log (id bigint generated always as identity primary key, person_id bigint not null references private.people (id) on delete cascade, at timestamptz not null default now(), kind text not null, info text not null default '');
create index on private.log (person_id, id desc);
create table private.tries (who text not null, at timestamptz not null default now()); create index on private.tries (who, at);
create table private.admin (one boolean primary key default true check (one), pass text, setup text, setup_until timestamptz, wrong int not null default 0, stop_until timestamptz);
create table private.sessions (token text primary key, at timestamptz not null default now(), seen_at timestamptz not null default now());
create table private.scan (one boolean primary key default true check (one), key text, alive_at timestamptz, want_at timestamptz, want_full boolean not null default false, last_at timestamptz, full_at timestamptz, last_state text not null default '', fail_at timestamptz, last_new int not null default 0, last_gone int not null default 0, last_n int not null default 0);
insert into private.admin default values; insert into private.scan default values;
alter table private.people enable row level security; alter table private.orders enable row level security; alter table private.devices enable row level security; alter table private.log enable row level security; alter table private.tries enable row level security; alter table private.admin enable row level security; alter table private.sessions enable row level security; alter table private.scan enable row level security;

create function private.hash(t text) returns text language sql immutable set search_path = '' as $$ select encode(extensions.digest(t, 'sha256'), 'hex') $$;
create function private.plain(t text) returns text language sql immutable set search_path = '' as $$ select lower(regexp_replace(regexp_replace(coalesce(t, ''), '\s', '', 'g'), '^@+', '')) $$;
create function private.note(i bigint, k text, t text default '') returns void language sql set search_path = '' as $$ insert into private.log (person_id, kind, info) values (i, k, t) $$;
create function private.need(t text) returns void language plpgsql set search_path = '' as $$ begin
  update private.sessions set seen_at = now() where token = private.hash(coalesce(t, '')) and seen_at > now() - interval '180 days';
  if not found then raise exception 'login'; end if; end $$;
create function private.enter() returns text language plpgsql set search_path = '' as $$ declare t text := encode(extensions.gen_random_bytes(32), 'hex'); begin
  delete from private.sessions where seen_at < now() - interval '180 days'; insert into private.sessions (token) values (private.hash(t)); return t; end $$;
create function private.seats(i bigint) returns int language sql stable set search_path = '' as $$ select least(50, p.extra + coalesce((select sum(o.qty) from private.orders o where o.person_id = i and o.good), 0))::int from private.people p where p.id = i $$;
-- off: taken out by hand · gone: every order fell through · used: signed in somewhere · free: may sign in
create function private.kind(p private.people) returns text language sql stable set search_path = '' as $$ select case when p.off_at is not null then 'off' when private.seats(p.id) = 0 then 'gone' when exists (select from private.devices d where d.person_id = p.id) then 'used' else 'free' end $$;
-- fewer trays than devices: the ones that were not used for longest go
create function private.trim(i bigint) returns void language sql set search_path = '' as $$ delete from private.devices where id in (select d.id from private.devices d where d.person_id = i order by d.seen_at desc, d.id desc offset greatest(0, private.seats(i))) $$;
create function private.caller() returns text language sql stable set search_path = '' as $$ select private.hash(coalesce(split_part(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1), '')) $$;

-- ---------- for the customer's page ----------
-- As many devices as trays. One more takes the place of the one not used for longest: twice at once, after that once every 24 hours.
create function public.user_login(p_account text, p_device text, p_name text default '', p_take boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p private.people; d text; n text := left(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), 40); s int; old private.devices; k int; w text := private.caller(); begin
  if length(coalesce(p_device, '')) not between 16 and 80 then raise exception 'device'; end if; d := private.hash(p_device);
  if (select count(*) from private.tries t where t.who = w and t.at > now() - interval '1 hour') >= 30 then return jsonb_build_object('state', 'slow'); end if;
  select * into p from private.people where account = private.plain(p_account) for update;
  if not found then delete from private.tries where at < now() - interval '1 day'; insert into private.tries (who) values (w); return jsonb_build_object('state', 'none'); end if;
  s := private.seats(p.id); if p.off_at is not null or s = 0 then return jsonb_build_object('state', 'off'); end if;
  update private.devices set seen_at = now() where person_id = p.id and device = d; if found then update private.people set seen_at = now() where id = p.id; return jsonb_build_object('state', 'ok', 'seats', s); end if;
  if (select count(*) from private.devices where person_id = p.id) < s then
    insert into private.devices (person_id, device, name) values (p.id, d, n); update private.people set seen_at = now() where id = p.id; perform private.note(p.id, 'login', n); return jsonb_build_object('state', 'ok', 'seats', s);
  end if;
  select * into old from private.devices where person_id = p.id order by seen_at, id limit 1;
  if p.cool_until > now() then return jsonb_build_object('state', 'wait', 'until', p.cool_until, 'name', old.name); end if;
  if not coalesce(p_take, false) then return jsonb_build_object('state', 'busy', 'name', old.name, 'at', old.seen_at, 'free', greatest(0, 2 - p.switches), 'seats', s); end if;
  k := p.switches + 1; delete from private.devices where id = old.id; insert into private.devices (person_id, device, name) values (p.id, d, n);
  update private.people set seen_at = now(), switches = k, cool_until = case when k >= 2 then now() + interval '24 hours' end where id = p.id;
  perform private.note(p.id, 'switch', old.name || ' → ' || n); return jsonb_build_object('state', 'ok', 'seats', s);
end $$;

create function public.user_check(p_account text, p_device text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p private.people; l private.devices; begin
  select * into p from private.people where account = private.plain(p_account);
  if not found or p.off_at is not null or private.seats(p.id) = 0 then return jsonb_build_object('state', 'off'); end if;
  update private.devices set seen_at = now() where person_id = p.id and device = private.hash(coalesce(p_device, ''));
  if found then update private.people set seen_at = now() where id = p.id; return jsonb_build_object('state', 'ok', 'seats', private.seats(p.id)); end if;
  select * into l from private.devices where person_id = p.id order by at desc, id desc limit 1;
  return jsonb_build_object('state', 'out', 'name', coalesce(l.name, ''), 'at', l.at);
end $$;

-- ---------- for the Chrome helper: it may add, it cannot read ----------
create function private.helper(k text) returns void language plpgsql set search_path = '' as $$ begin update private.scan set alive_at = now() where key = private.hash(coalesce(k, '')); if not found then raise exception 'key'; end if; end $$;
create function public.scan_ask(p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$ declare s private.scan; begin
  perform private.helper(p_key); select * into s from private.scan; return jsonb_build_object('want', s.want_at is not null, 'full', s.want_full or s.full_at is null, 'last', s.last_at, 'full_at', s.full_at, 'fail', s.fail_at); end $$;

-- p_rows: [{ sn, account, qty, status }] · p_done: a whole look through the list, not just a page the owner happened to open
create function public.scan_put(p_key text, p_rows jsonb, p_state text default 'ok', p_done boolean default false, p_full boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r record; x bigint; was private.orders; fresh int := 0; gone int := 0; n int := 0; ok boolean; begin
  perform private.helper(p_key); if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 4000 then raise exception 'rows'; end if;
  for r in select distinct on (t.sn) t.sn, private.plain(t.account) as account, least(50, greatest(1, coalesce(t.qty, 1))) as qty, left(coalesce(t.status, ''), 40) as status from jsonb_to_recordset(p_rows) as t (sn text, account text, qty int, status text) where t.sn ~ '^[0-9]{6}[0-9A-Z]{4,16}$' and length(private.plain(t.account)) between 1 and 60 loop
    n := n + 1; ok := r.status <> '' and r.status !~ '不成立|取消|退貨|退款|未付款|待付款|運送失敗'; select * into was from private.orders where sn = r.sn;
    if was.sn is null and not ok then continue; end if; -- an order that never counted is not worth keeping
    select id into x from private.people where account = r.account; if x is null then insert into private.people (account) values (r.account) returning id into x; fresh := fresh + 1; end if;
    insert into private.orders (sn, person_id, qty, status, good, day) values (r.sn, x, r.qty, r.status, ok, case when substr(r.sn, 3, 2)::int between 1 and 12 and substr(r.sn, 5, 2)::int between 1 and 31 then to_date('20' || substr(r.sn, 1, 6), 'YYYYMMDD') end)
      on conflict (sn) do update set qty = excluded.qty, status = excluded.status, good = excluded.good, seen_at = now();
    if was.sn is null then perform private.note(x, 'order', r.sn || ' × ' || r.qty);
    elsif was.good and not ok then gone := gone + 1; perform private.note(x, 'void', r.sn || '（' || r.status || '）'); perform private.trim(x);
    elsif was.good is distinct from ok or was.qty > r.qty then perform private.trim(x); end if;
  end loop;
  if p_done then
    if p_state = 'ok' then update private.scan set last_at = now(), full_at = case when p_full then now() else full_at end, want_at = null, want_full = false, last_state = 'ok', fail_at = null, last_new = fresh, last_gone = gone, last_n = n where true;
    else update private.scan set want_at = null, want_full = false, last_state = left(p_state, 20), fail_at = now() where true; end if;
  end if;
  return jsonb_build_object('n', n, 'new', fresh, 'gone', gone); end $$;

-- ---------- for the owner ----------
create function public.admin_setup(p_key text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$ begin
  if length(coalesce(p_pass, '')) < 8 then return jsonb_build_object('state', 'short'); end if;
  update private.admin set pass = extensions.crypt(p_pass, extensions.gen_salt('bf', 10)), setup = null, setup_until = null, wrong = 0, stop_until = null where setup = private.hash(coalesce(p_key, '')) and setup_until > now();
  if not found then return jsonb_build_object('state', 'used'); end if;
  delete from private.sessions where true; return jsonb_build_object('state', 'ok', 'token', private.enter()); end $$;
create function public.admin_login(p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$ declare a private.admin; begin
  select * into a from private.admin for update;
  if a.pass is null then return jsonb_build_object('state', 'new'); end if;
  if a.stop_until > now() then return jsonb_build_object('state', 'wait', 'until', a.stop_until); end if;
  if a.pass = extensions.crypt(coalesce(p_pass, ''), a.pass) then update private.admin set wrong = 0, stop_until = null where true; return jsonb_build_object('state', 'ok', 'token', private.enter()); end if;
  update private.admin set wrong = case when a.wrong >= 4 then 0 else a.wrong + 1 end, stop_until = case when a.wrong >= 4 then now() + interval '15 minutes' end where true;
  return jsonb_build_object('state', 'wrong', 'left', 4 - a.wrong); end $$;
create function public.admin_logout(p_token text) returns void language sql security definer set search_path = '' as $$ delete from private.sessions where token = private.hash(coalesce(p_token, '')) $$;

create function private.row(p private.people) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'account', p.account, 'kind', private.kind(p), 'seats', private.seats(p.id), 'devices', (select count(*) from private.devices d where d.person_id = p.id), 'extra', p.extra, 'note', p.note, 'hand', p.by_hand, 'made', p.made_at, 'seen', p.seen_at, 'switches', p.switches,
    'cool', case when p.cool_until > now() then p.cool_until end, 'day', (select max(o.day) from private.orders o where o.person_id = p.id)) $$;

create function public.admin_list(p_token text, p_q text default '', p_show text default 'all', p_from int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare q text := replace(replace(replace(trim(coalesce(p_q, '')), '\', '\\'), '%', '\%'), '_', '\_'); r jsonb; n bigint; k jsonb; begin
  perform private.need(p_token);
  with hit as (select p, coalesce((select max(o.day) from private.orders o where o.person_id = p.id), (p.made_at at time zone 'Asia/Taipei')::date) as day from private.people p where (q = '' or p.account like '%' || lower(q) || '%' or p.note ilike '%' || q || '%' or exists (select from private.orders o where o.person_id = p.id and o.sn like '%' || upper(q) || '%')) and (p_show = 'all' or private.kind(p) = p_show or p_show = 'in' and private.kind(p) in ('free', 'used')))
  select (select count(*) from hit), (select coalesce(jsonb_agg(private.row(x.p) order by x.day desc, (x.p).id desc), '[]') from (select * from hit order by hit.day desc, (hit.p).id desc limit 40 offset greatest(0, p_from)) x) into n, r;
  select coalesce(jsonb_object_agg(g.kind, g.n), '{}') into k from (select private.kind(p) as kind, count(*) as n from private.people p group by 1) g;
  return jsonb_build_object('rows', r, 'total', n, 'counts', k); end $$;

create function public.admin_one(p_token text, p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$ declare p private.people; begin
  perform private.need(p_token); select * into p from private.people where id = p_id; if not found then return null; end if;
  return private.row(p) || jsonb_build_object(
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('sn', o.sn, 'qty', o.qty, 'status', o.status, 'good', o.good, 'day', o.day) order by o.day desc, o.sn desc), '[]') from private.orders o where o.person_id = p.id),
    'on', (select coalesce(jsonb_agg(jsonb_build_object('name', d.name, 'at', d.at, 'seen', d.seen_at) order by d.seen_at desc), '[]') from private.devices d where d.person_id = p.id),
    'log', (select coalesce(jsonb_agg(jsonb_build_object('at', l.at, 'kind', l.kind, 'info', l.info) order by l.id desc), '[]') from (select * from private.log where person_id = p.id order by id desc limit 60) l)); end $$;

create function public.admin_log(p_token text, p_from int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$ begin
  perform private.need(p_token);
  return (select coalesce(jsonb_agg(jsonb_build_object('at', l.at, 'kind', l.kind, 'info', l.info, 'id', l.person_id, 'account', l.account) order by l.id desc), '[]') from (select g.*, p.account from private.log g join private.people p on p.id = g.person_id order by g.id desc limit 60 offset greatest(0, p_from)) l); end $$;

create function public.admin_add(p_token text, p_account text, p_extra int default 1, p_note text default '') returns jsonb language plpgsql security definer set search_path = '' as $$ declare a text := private.plain(p_account); x bigint; begin
  perform private.need(p_token); if length(a) not between 1 and 60 then raise exception 'account'; end if;
  select id into x from private.people where account = a; if x is not null then return jsonb_build_object('state', 'have', 'id', x); end if;
  insert into private.people (account, extra, note, by_hand) values (a, least(50, greatest(1, coalesce(p_extra, 1))), left(trim(coalesce(p_note, '')), 200), true) returning id into x; perform private.note(x, 'hand'); return jsonb_build_object('state', 'ok', 'id', x); end $$;

create function public.admin_save(p_token text, p_id bigint, p_note text, p_extra int) returns jsonb language plpgsql security definer set search_path = '' as $$ begin
  perform private.need(p_token); update private.people set note = left(trim(coalesce(p_note, '')), 200), extra = least(50, greatest(0, coalesce(p_extra, 0))) where id = p_id; perform private.trim(p_id); return public.admin_one(p_token, p_id); end $$;

-- cool: no more waiting · out: sign every device out · off / on: take the person out, and back in. Somebody taken out stays out, whatever the next scan finds
create function public.admin_do(p_token text, p_id bigint, p_act text) returns jsonb language plpgsql security definer set search_path = '' as $$ declare i text := ''; begin
  perform private.need(p_token); perform from private.people where id = p_id for update; if not found then return null; end if;
  if p_act = 'cool' then update private.people set cool_until = null where id = p_id;
  elsif p_act = 'out' then select coalesce(string_agg(name, '、' order by id), '') into i from private.devices where person_id = p_id; delete from private.devices where person_id = p_id; update private.people set cool_until = null where id = p_id;
  elsif p_act = 'off' then delete from private.devices where person_id = p_id; delete from private.log where person_id = p_id and kind in ('login', 'switch', 'out'); update private.people set off_at = now(), cool_until = null where id = p_id;
  elsif p_act = 'on' then update private.people set off_at = null where id = p_id;
  else raise exception 'act'; end if; perform private.note(p_id, p_act, i); return public.admin_one(p_token, p_id); end $$;

create function public.admin_pair(p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$ declare k text := encode(extensions.gen_random_bytes(24), 'hex'); begin perform private.need(p_token); update private.scan set key = private.hash(k), alive_at = null where true; return jsonb_build_object('key', k); end $$;
create function public.admin_scan(p_token text, p_want boolean default false, p_full boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$ declare s private.scan; begin
  perform private.need(p_token); if p_want then update private.scan set want_at = now(), want_full = coalesce(p_full, false) where true; end if; select * into s from private.scan;
  return jsonb_build_object('now', now(), 'paired', s.key is not null, 'alive', s.alive_at, 'want', s.want_at, 'last', s.last_at, 'state', s.last_state, 'fail', s.fail_at, 'new', s.last_new, 'gone', s.last_gone, 'n', s.last_n); end $$;
create function public.ping() returns int language sql security definer set search_path = '' as $$ select count(*)::int from private.admin $$; -- keeps a quiet project from being paused

revoke execute on all functions in schema private from public;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.user_login(text, text, text, boolean), public.user_check(text, text), public.scan_ask(text), public.scan_put(text, jsonb, text, boolean, boolean), public.admin_setup(text, text), public.admin_login(text), public.admin_logout(text), public.admin_list(text, text, text, int), public.admin_one(text, bigint), public.admin_log(text, int),
  public.admin_add(text, text, int, text), public.admin_save(text, bigint, text, int), public.admin_do(text, bigint, text), public.admin_pair(text), public.admin_scan(text, boolean, boolean), public.ping() to anon, authenticated;
