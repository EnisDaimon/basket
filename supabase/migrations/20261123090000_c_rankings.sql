-- C · Sıralama ve ligler: tablolar, kendi sıran, sıra değişimi, özel ligler, sezon rozetleri.
-- docs/01 §6.7–6.8, docs/02 §4–§6, docs/08 §6. İstemci tablolara doğrudan erişmez; her şey yetkili
-- RPC'lerle (security definer + auth.uid()) okunur ve yazılır. Gizli profiller bölgesel tablolarda maskelenir.

-- ---------------------------------------------------------------- ligler
create table public.leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 30),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.league_members (
  league_id uuid not null references public.leagues (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);
create index league_members_user_idx on public.league_members (user_id);

create table public.league_invites (
  code text primary key check (code ~ '^[A-Z0-9]{6}$'),
  league_id uuid not null references public.leagues (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days',
  revoked_at timestamptz
);
create index league_invites_league_idx on public.league_invites (league_id);

alter table public.leagues enable row level security;
alter table public.league_members enable row level security;
alter table public.league_invites enable row level security;

-- ---------------------------------------------------------------- sıra anlık görüntüsü ve rozetler
-- Her gece toplam tablolarının sırası saklanır; "sıra değişimi" okları bununla hesaplanır.
create table public.rank_snapshots (
  board text not null,              -- "city:34:CHALLENGE:2026-11", "country:TR:ZAMANA_KARSI:all", "league:<uuid>:CHALLENGE:2026-11"
  user_id uuid not null references public.profiles (id) on delete cascade,
  rank int not null,
  taken_at timestamptz not null default now(),
  primary key (board, user_id)
);
alter table public.rank_snapshots enable row level security;

create table public.season_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  period text not null check (period ~ '^\d{4}-\d{2}$'),
  board text not null,              -- "city:34:CHALLENGE" ya da "country:TR:CHALLENGE"
  rank smallint not null check (rank between 1 and 3),
  created_at timestamptz not null default now(),
  primary key (user_id, period, board)
);
alter table public.season_badges enable row level security;
create policy "season_badges: sahibi okur" on public.season_badges for select using ((select auth.uid()) = user_id);

create table public.season_closures (
  period text primary key,
  closed_at timestamptz not null default now()
);
alter table public.season_closures enable row level security;

-- ---------------------------------------------------------------- yardımcılar
create function public.season_start() returns timestamptz
language sql stable set search_path = '' as $$
  select date_trunc('month', now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul'
$$;

create function public.player_name(p public.profiles) returns text
language sql immutable set search_path = '' as $$
  select coalesce(nullif(btrim(p.display_name), ''), p.username)
$$;

/** Bir tablonun satırları: toplam (p_challenge null) ya da tek challenge, kapsama göre süzülmüş. */
create function public.board_entries(p_scope text, p_mode public.challenge_type, p_period text, p_challenge text, p_league uuid, p_city smallint)
returns table (user_id uuid, score int, reached_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select x.user_id, x.score, x.reached_at
  from (
    select t.user_id, t.total as score, t.updated_at as reached_at
    from public.user_totals t
    where p_challenge is null and t.mode = p_mode and t.period = p_period
    union all
    select b.user_id, b.score, b.achieved_at
    from public.best_scores b
    join public.challenges c on c.id = b.challenge_id
    where p_challenge is not null and b.challenge_id = p_challenge and b.period = p_period
      and c.type = p_mode and c.source = 'CATALOG'
  ) x
  join public.profiles p on p.id = x.user_id and p.deleted_at is null
  where p_scope = 'country'
     or (p_scope = 'city' and p.city_id = p_city)
     or (p_scope = 'league' and exists (select 1 from public.league_members m where m.league_id = p_league and m.user_id = x.user_id))
$$;

/** Sıralanmış tablo. Eşitlikte skora önce ulaşan üstte (docs/07 §1.3). */
create function public.board_ranked(p_scope text, p_mode public.challenge_type, p_period text, p_challenge text, p_league uuid, p_city smallint)
returns table (rk int, user_id uuid, score int, reached_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select (row_number() over (order by e.score desc, e.reached_at asc, e.user_id))::int, e.user_id, e.score, e.reached_at
  from public.board_entries(p_scope, p_mode, p_period, p_challenge, p_league, p_city) e
$$;

/** Bir oyuncunun tablodaki sırası (yoksa null). Bütün tabloyu sıralamadan: daha iyi olanları sayar (docs/02 §6). */
create function public.rank_of(p_user uuid, p_scope text, p_mode public.challenge_type, p_period text, p_challenge text, p_league uuid, p_city smallint)
returns int
language sql stable security definer set search_path = '' as $$
  with e as (select * from public.board_entries(p_scope, p_mode, p_period, p_challenge, p_league, p_city)),
       mine as (select * from e where e.user_id = p_user)
  select case when not exists (select 1 from mine) then null
              else 1 + (select count(*) from e, mine
                        where e.score > mine.score or (e.score = mine.score and (e.reached_at, e.user_id) < (mine.reached_at, mine.user_id)))::int
         end
$$;

create function public.board_key(p_scope text, p_mode public.challenge_type, p_period text, p_league uuid, p_city smallint)
returns text
language sql immutable set search_path = '' as $$
  select p_scope || ':' || case p_scope when 'city' then p_city::text when 'league' then p_league::text else 'TR' end
         || ':' || p_mode::text || ':' || p_period
$$;

create function public.is_league_member(p_league uuid, p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.league_members m where m.league_id = p_league and m.user_id = p_user)
$$;

-- ---------------------------------------------------------------- tablo okuma (istemci)
/**
 * Tablo satırları (ilk p_limit). p_period: 'season' | 'all'. p_challenge: null = bölüm toplamı.
 * Gizli profil bölgesel tabloda adsız/kimliksiz döner; ligde üyeler birbirini görür (docs/08 §6).
 * TODO(E): engellenen kullanıcılar hiçbir tabloda görünmeyecek (blocks tablosu).
 */
create function public.leaderboard(p_scope text, p_mode public.challenge_type, p_period text default 'season',
  p_challenge text default null, p_league uuid default null, p_limit int default 100)
returns table (rank int, user_id uuid, name text, avatar_path text, score int, games int, change int, is_me boolean, hidden boolean)
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  v_city smallint;
  v_period text := case when p_period = 'all' then 'all' else public.current_period() end;
  v_since timestamptz := case when p_period = 'all' then '-infinity'::timestamptz else public.season_start() end;
  v_key text;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if p_scope not in ('city', 'country', 'league') then raise exception 'bad_scope'; end if;
  if p_scope = 'league' and not public.is_league_member(p_league, me) then raise exception 'not_member'; end if;
  select pr.city_id into v_city from public.profiles pr where pr.id = me;
  v_key := public.board_key(p_scope, p_mode, v_period, p_league, v_city);

  return query
  select r.rk,
         case when hid then null else r.user_id end,
         case when hid then null else public.player_name(p) end,
         case when hid then null else p.avatar_path end,
         r.score,
         (select count(*)::int from public.attempts a join public.challenges c on c.id = a.challenge_id
           where a.user_id = r.user_id and a.status = 'valid' and a.completed_at >= v_since
             and c.type = p_mode and c.source = 'CATALOG' and (p_challenge is null or a.challenge_id = p_challenge)),
         case when p_challenge is null then (select s.rank - r.rk from public.rank_snapshots s where s.board = v_key and s.user_id = r.user_id) end,
         r.user_id = me,
         hid
  from public.board_ranked(p_scope, p_mode, v_period, p_challenge, p_league, v_city) r
  join public.profiles p on p.id = r.user_id
  cross join lateral (select (p_scope <> 'league' and p.visibility = 'private' and r.user_id <> me) as hid) h
  where r.rk <= least(greatest(p_limit, 1), 200)
  order by r.rk;
end $$;

/** Kendi satırın (tablo ne kadar uzun olursa olsun, docs/01 §6.8) ve tablodaki oyuncu sayısı. */
create function public.my_position(p_scope text, p_mode public.challenge_type, p_period text default 'season',
  p_challenge text default null, p_league uuid default null)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  v_city smallint;
  v_period text := case when p_period = 'all' then 'all' else public.current_period() end;
  v_since timestamptz := case when p_period = 'all' then '-infinity'::timestamptz else public.season_start() end;
  v_rank int;
  v_score int;
  v_players int;
  v_snap int;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if p_scope = 'league' and not public.is_league_member(p_league, me) then raise exception 'not_member'; end if;
  select pr.city_id into v_city from public.profiles pr where pr.id = me;
  select count(*)::int into v_players from public.board_entries(p_scope, p_mode, v_period, p_challenge, p_league, v_city);
  v_rank := public.rank_of(me, p_scope, p_mode, v_period, p_challenge, p_league, v_city);
  if v_rank is not null then
    select e.score into v_score from public.board_entries(p_scope, p_mode, v_period, p_challenge, p_league, v_city) e where e.user_id = me;
    if p_challenge is null then
      select s.rank into v_snap from public.rank_snapshots s
      where s.board = public.board_key(p_scope, p_mode, v_period, p_league, v_city) and s.user_id = me;
    end if;
  end if;
  return jsonb_build_object(
    'rank', v_rank, 'score', v_score, 'players', v_players,
    'change', case when v_snap is not null and v_rank is not null then v_snap - v_rank end,
    'games', (select count(*) from public.attempts a join public.challenges c on c.id = a.challenge_id
              where a.user_id = me and a.status = 'valid' and a.completed_at >= v_since
                and c.type = p_mode and c.source = 'CATALOG' and (p_challenge is null or a.challenge_id = p_challenge)),
    'city', (select ci.name from public.cities ci where ci.id = v_city));
end $$;

/** B4 challenge detayı: bu challenge'da şehir, Türkiye ve liglerindeki en iyi sıran (bu sezon). */
create function public.my_challenge_ranks(p_challenge text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  v_city smallint;
  v_mode public.challenge_type;
  v_period text := public.current_period();
begin
  if me is null then raise exception 'unauthorized'; end if;
  select pr.city_id into v_city from public.profiles pr where pr.id = me;
  select c.type into v_mode from public.challenges c where c.id = p_challenge and c.source = 'CATALOG';
  if v_mode is null then return jsonb_build_object('city', null, 'country', null, 'league', null); end if;
  return jsonb_build_object(
    'city', public.rank_of(me, 'city', v_mode, v_period, p_challenge, null, v_city),
    'country', public.rank_of(me, 'country', v_mode, v_period, p_challenge, null, v_city),
    'league', (select min(public.rank_of(me, 'league', v_mode, v_period, p_challenge, m.league_id, v_city))
               from public.league_members m where m.user_id = me));
end $$;

-- ---------------------------------------------------------------- lig işlemleri
create function public.new_invite_code(p_league uuid, p_user uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- karışan 0/O, 1/I yok
  c text;
begin
  loop
    select string_agg(substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1), '') into c from generate_series(1, 6);
    exit when not exists (select 1 from public.league_invites i where i.code = c);
  end loop;
  insert into public.league_invites (code, league_id, created_by) values (c, p_league, p_user);
  return c;
end $$;

create function public.require_owner(p_league uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not exists (select 1 from public.leagues l where l.id = p_league and l.owner_id = me) then raise exception 'not_owner'; end if;
  return me;
end $$;

/** C4: lig kurar. Premium sunucuda kontrol edilir (docs/02 §3.7). */
create function public.create_league(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  v_id uuid;
  v_code text;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not coalesce((select pr.is_premium from public.profiles pr where pr.id = me and pr.deleted_at is null), false) then
    raise exception 'premium_required';
  end if;
  if (select count(*) from public.leagues l where l.owner_id = me and l.created_at > now() - interval '1 day') >= 5 then
    raise exception 'rate_limited';
  end if;
  insert into public.leagues (name, owner_id) values (btrim(p_name), me) returning id into v_id;
  insert into public.league_members (league_id, user_id, role) values (v_id, me, 'owner');
  v_code := public.new_invite_code(v_id, me);
  return jsonb_build_object('id', v_id, 'code', v_code);
end $$;

/** C5: geçerli davet kodu (yoksa üretir). Yalnızca kurucu davet eder (docs/01 §6.7). */
create function public.league_invite_code(p_league uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.require_owner(p_league);
  c text;
begin
  select i.code into c from public.league_invites i
  where i.league_id = p_league and i.revoked_at is null and i.expires_at > now() + interval '1 day'
  order by i.created_at desc limit 1;
  return coalesce(c, public.new_invite_code(p_league, me));
end $$;

/** C6 "Linki yenile": eski linkler çalışmaz olur. */
create function public.refresh_league_invite(p_league uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.require_owner(p_league);
begin
  update public.league_invites set revoked_at = now() where league_id = p_league and revoked_at is null;
  return public.new_invite_code(p_league, me);
end $$;

/** C7: davet önizlemesi. Geçersiz/süresi dolmuş kodda valid=false. */
create function public.league_invite_preview(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  i public.league_invites;
  l public.leagues;
  n int;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select * into i from public.league_invites x where x.code = upper(btrim(p_code)) and x.revoked_at is null and x.expires_at > now();
  if not found then return jsonb_build_object('valid', false); end if;
  select * into l from public.leagues x where x.id = i.league_id;
  select count(*)::int into n from public.league_members m where m.league_id = l.id;
  return jsonb_build_object('valid', true, 'league_id', l.id, 'name', l.name,
    'owner', (select public.player_name(p) from public.profiles p where p.id = l.owner_id),
    'members', n, 'max', 50, 'full', n >= 50, 'member', public.is_league_member(l.id, me));
end $$;

/** C7 "Katıl": en fazla 50 üye (docs/01 §6.7). Zaten üyeyse aynı lig döner. */
create function public.join_league(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  i public.league_invites;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select * into i from public.league_invites x where x.code = upper(btrim(p_code)) and x.revoked_at is null and x.expires_at > now();
  if not found then raise exception 'invalid_invite'; end if;
  perform 1 from public.leagues l where l.id = i.league_id for update; -- aynı anda katılımlarda üye sınırı aşılmasın
  if public.is_league_member(i.league_id, me) then return i.league_id; end if;
  if (select count(*) from public.league_members m where m.league_id = i.league_id) >= 50 then raise exception 'league_full'; end if;
  insert into public.league_members (league_id, user_id) values (i.league_id, me);
  return i.league_id;
end $$;

create function public.leave_league(p_league uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'unauthorized'; end if;
  if exists (select 1 from public.leagues l where l.id = p_league and l.owner_id = me) then raise exception 'owner_cannot_leave'; end if;
  delete from public.league_members where league_id = p_league and user_id = me;
end $$;

create function public.remove_league_member(p_league uuid, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.require_owner(p_league);
begin
  if p_user = me then raise exception 'owner_cannot_leave'; end if;
  delete from public.league_members where league_id = p_league and user_id = p_user;
end $$;

create function public.rename_league(p_league uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_owner(p_league);
  update public.leagues set name = btrim(p_name) where id = p_league;
end $$;

create function public.delete_league(p_league uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_owner(p_league);
  delete from public.leagues where id = p_league;
end $$;

/** C2 "Liglerim": üye sayısı, kurucu, bu sezon challenge toplamındaki sıran. */
create function public.my_leagues()
returns table (id uuid, name text, members int, owner_name text, owned boolean, my_rank int)
language sql stable security definer set search_path = '' as $$
  select l.id, l.name,
         (select count(*)::int from public.league_members x where x.league_id = l.id),
         (select public.player_name(p) from public.profiles p where p.id = l.owner_id),
         l.owner_id = auth.uid(),
         public.rank_of(auth.uid(), 'league', 'CHALLENGE', public.current_period(), null, l.id, null)
  from public.leagues l
  join public.league_members m on m.league_id = l.id and m.user_id = auth.uid()
  order by m.joined_at
$$;

/** C3/C6: lig bilgisi ve üyeler (yalnızca üyeler görür). */
create function public.league_detail(p_league uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
  l public.leagues;
begin
  if me is null or not public.is_league_member(p_league, me) then raise exception 'not_member'; end if;
  select * into l from public.leagues x where x.id = p_league;
  return jsonb_build_object('id', l.id, 'name', l.name, 'owned', l.owner_id = me,
    'owner', (select public.player_name(p) from public.profiles p where p.id = l.owner_id),
    'members', (select jsonb_agg(jsonb_build_object('user_id', p.id, 'name', public.player_name(p), 'username', p.username,
                                                    'role', m.role, 'is_me', p.id = me) order by m.role desc, m.joined_at)
                from public.league_members m join public.profiles p on p.id = m.user_id where m.league_id = p_league));
end $$;

/** E1 rozetler: kendi sezon rozetlerin. */
create function public.my_badges() returns table (period text, board text, rank smallint, city text)
language sql stable security definer set search_path = '' as $$
  select b.period, b.board, b.rank,
         case when b.board like 'city:%' then (select c.name from public.cities c where c.id = split_part(b.board, ':', 2)::smallint) end
  from public.season_badges b where b.user_id = auth.uid()
  order by b.period desc, b.rank
$$;

-- ---------------------------------------------------------------- zamanlanmış işler
/** Her gece: toplam tablolarının sırası (sıra değişimi oklarının referansı). */
create function public.snapshot_ranks() returns void
language plpgsql security definer set search_path = '' as $$
declare v_period text := public.current_period();
begin
  delete from public.rank_snapshots where true;
  insert into public.rank_snapshots (board, user_id, rank)
  select 'country:TR:' || t.mode || ':' || t.period, t.user_id,
         row_number() over (partition by t.mode, t.period order by t.total desc, t.updated_at, t.user_id)
  from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period in ('all', v_period);
  insert into public.rank_snapshots (board, user_id, rank)
  select 'city:' || p.city_id || ':' || t.mode || ':' || t.period, t.user_id,
         row_number() over (partition by p.city_id, t.mode, t.period order by t.total desc, t.updated_at, t.user_id)
  from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period in ('all', v_period);
  insert into public.rank_snapshots (board, user_id, rank)
  select 'league:' || m.league_id || ':' || t.mode || ':' || t.period, t.user_id,
         row_number() over (partition by m.league_id, t.mode, t.period order by t.total desc, t.updated_at, t.user_id)
  from public.user_totals t
  join public.league_members m on m.user_id = t.user_id
  join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period in ('all', v_period);
end $$;

/**
 * Sezon kapanışı: biten ayın şehir ve Türkiye toplam tablolarında ilk 3'e rozet (docs/01 §6.8).
 * TODO(karar): rozet hangi tablolardan verilir? Şimdilik şehir + Türkiye, iki mod da. Tekrar çalışması güvenli.
 */
create function public.close_season(p_period text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.season_closures s where s.period = p_period) then return; end if;
  insert into public.season_badges (user_id, period, board, rank)
  select user_id, p_period, board, rk from (
    select t.user_id, 'country:TR:' || t.mode as board,
           row_number() over (partition by t.mode order by t.total desc, t.updated_at, t.user_id) as rk
    from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
    where t.period = p_period and t.total > 0
    union all
    select t.user_id, 'city:' || p.city_id || ':' || t.mode,
           row_number() over (partition by p.city_id, t.mode order by t.total desc, t.updated_at, t.user_id)
    from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
    where t.period = p_period and t.total > 0
  ) x where rk <= 3
  on conflict do nothing;
  insert into public.season_closures (period) values (p_period);
end $$;

/** Saatlik: Türkiye saatiyle yeni ay başladıysa önceki sezonu kapatır (pg_cron UTC çalışır). */
create function public.close_previous_season() returns void
language sql security definer set search_path = '' as $$
  select public.close_season(to_char((now() at time zone 'Europe/Istanbul') - interval '1 month', 'YYYY-MM'))
  where not exists (select 1 from public.season_closures s
                    where s.period = to_char((now() at time zone 'Europe/Istanbul') - interval '1 month', 'YYYY-MM'))
$$;

-- ---------------------------------------------------------------- yetkiler
revoke all on public.leagues, public.league_members, public.league_invites, public.rank_snapshots,
  public.season_badges, public.season_closures from anon, authenticated;

do $$
declare f text;
begin
  -- İç fonksiyonlar dışarı kapalı.
  foreach f in array array[
    'public.season_start()', 'public.player_name(public.profiles)',
    'public.board_entries(text, public.challenge_type, text, text, uuid, smallint)',
    'public.board_ranked(text, public.challenge_type, text, text, uuid, smallint)',
    'public.rank_of(uuid, text, public.challenge_type, text, text, uuid, smallint)',
    'public.board_key(text, public.challenge_type, text, uuid, smallint)',
    'public.is_league_member(uuid, uuid)', 'public.new_invite_code(uuid, uuid)', 'public.require_owner(uuid)',
    'public.snapshot_ranks()', 'public.close_season(text)', 'public.close_previous_season()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  -- İstemcinin çağırdığı RPC'ler: yalnızca giriş yapmış kullanıcı.
  foreach f in array array[
    'public.leaderboard(text, public.challenge_type, text, text, uuid, int)',
    'public.my_position(text, public.challenge_type, text, text, uuid)',
    'public.my_challenge_ranks(text)', 'public.create_league(text)', 'public.league_invite_code(uuid)',
    'public.refresh_league_invite(uuid)', 'public.league_invite_preview(text)', 'public.join_league(text)',
    'public.leave_league(uuid)', 'public.remove_league_member(uuid, uuid)', 'public.rename_league(uuid, text)',
    'public.delete_league(uuid)', 'public.my_leagues()', 'public.league_detail(uuid)', 'public.my_badges()'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
