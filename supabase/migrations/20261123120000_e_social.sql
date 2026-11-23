-- E · Profil ve arkadaşlar: arkadaşlık, davet kodu, arama, oyuncu profili, engelleme/şikâyet,
-- şehir değiştirme (30 gün), profil fotoğrafı (Storage), hesap silme (30 gün geri alınabilir).
-- docs/01 §6, docs/02 §4–§5, docs/08 §6 ve §8. Yazmalar yetkili RPC'lerle; tablolara doğrudan erişim yok.

-- ---------------------------------------------------------------- tablolar
-- Her çift için tek satır (user_low < user_high), docs/02 §4.
create table public.friendships (
  user_low uuid not null references public.profiles (id) on delete cascade,
  user_high uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('pending', 'accepted')),
  requested_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  primary key (user_low, user_high),
  check (user_low < user_high)
);
create index friendships_high_idx on public.friendships (user_high);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 500),
  created_at timestamptz not null default now()
);

-- Kalıcı arkadaş davet kodu: basket.app/i/<kod>. Gizli profilde de çalışır (docs/08 §6).
create table public.friend_invites (
  code text primary key check (code ~ '^[A-Z0-9]{8}$'),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.friend_invites enable row level security;
revoke all on public.friendships, public.blocks, public.reports, public.friend_invites from anon, authenticated;

-- ---------------------------------------------------------------- yardımcılar
create function public.pair_low(a uuid, b uuid) returns uuid language sql immutable set search_path = '' as $$ select least(a, b) $$;
create function public.pair_high(a uuid, b uuid) returns uuid language sql immutable set search_path = '' as $$ select greatest(a, b) $$;

create function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
                 where f.user_low = least(a, b) and f.user_high = greatest(a, b) and f.status = 'accepted')
$$;

/** İki yönden herhangi biri engellediyse true. */
create function public.blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks x
                 where (x.blocker_id = a and x.blocked_id = b) or (x.blocker_id = b and x.blocked_id = a))
$$;

/** Kullanıcı adından aktif profil kimliği (silinmiş hesap ve engel ilişkisi varsa null). */
create function public.visible_user(p_username text) returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.profiles p
  where p.username = lower(btrim(p_username)) and p.deleted_at is null
    and not public.blocked_between(p.id, auth.uid())
$$;

create function public.relationship(me uuid, other uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when me = other then 'self'
    when f.status = 'accepted' then 'friend'
    when f.status = 'pending' and f.requested_by = me then 'requested'
    when f.status = 'pending' then 'incoming'
    else 'none' end
  from (select 1) d
  left join public.friendships f on f.user_low = least(me, other) and f.user_high = greatest(me, other)
$$;

-- ---------------------------------------------------------------- arkadaşlık
/** İstek gönder. Karşı taraf zaten istek göndermişse doğrudan arkadaş olunur. */
create function public.send_friend_request(p_username text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid := public.visible_user(p_username);
  f public.friendships;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if other is null then raise exception 'not_found'; end if;
  if other = me then raise exception 'self'; end if;
  -- Hız sınırı (docs/02 §9): günde en fazla 50 istek.
  if (select count(*) from public.friendships x where x.requested_by = me and x.created_at > now() - interval '1 day') >= 50 then
    raise exception 'rate_limited';
  end if;
  select * into f from public.friendships x where x.user_low = least(me, other) and x.user_high = greatest(me, other) for update;
  if found then
    if f.status = 'accepted' then return 'friend'; end if;
    if f.requested_by = me then return 'requested'; end if;
    update public.friendships set status = 'accepted', accepted_at = now()
      where user_low = f.user_low and user_high = f.user_high;
    return 'friend';
  end if;
  insert into public.friendships (user_low, user_high, status, requested_by) values (least(me, other), greatest(me, other), 'pending', me);
  return 'requested';
end $$;

/** Gelen isteği kabul ya da reddet. */
create function public.respond_friend_request(p_username text, p_accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid := public.visible_user(p_username);
begin
  if me is null then raise exception 'unauthorized'; end if;
  if other is null then raise exception 'not_found'; end if;
  if p_accept then
    update public.friendships set status = 'accepted', accepted_at = now()
      where user_low = least(me, other) and user_high = greatest(me, other) and status = 'pending' and requested_by = other;
    if not found then raise exception 'no_request'; end if;
    return 'friend';
  end if;
  delete from public.friendships
    where user_low = least(me, other) and user_high = greatest(me, other) and status = 'pending' and requested_by = other;
  return 'none';
end $$;

/** Gönderilen isteği iptal et ya da arkadaşlıktan çıkar. */
create function public.remove_friendship(p_username text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select p.id into other from public.profiles p where p.username = lower(btrim(p_username));
  if other is null then return; end if;
  delete from public.friendships where user_low = least(me, other) and user_high = greatest(me, other);
end $$;

create function public.my_friends()
returns table (username text, name text, city text, avatar_path text, since timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.username, public.player_name(p), c.name, p.avatar_path, f.accepted_at
  from public.friendships f
  join public.profiles p on p.id = case when f.user_low = auth.uid() then f.user_high else f.user_low end
  join public.cities c on c.id = p.city_id
  where (f.user_low = auth.uid() or f.user_high = auth.uid()) and f.status = 'accepted' and p.deleted_at is null
  order by public.player_name(p)
$$;

/** Bekleyen istekler: direction = 'incoming' | 'outgoing'. */
create function public.my_friend_requests()
returns table (username text, name text, city text, direction text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.username, public.player_name(p), c.name,
         case when f.requested_by = auth.uid() then 'outgoing' else 'incoming' end, f.created_at
  from public.friendships f
  join public.profiles p on p.id = case when f.user_low = auth.uid() then f.user_high else f.user_low end
  join public.cities c on c.id = p.city_id
  where (f.user_low = auth.uid() or f.user_high = auth.uid()) and f.status = 'pending' and p.deleted_at is null
  order by f.created_at desc
$$;

-- ---------------------------------------------------------------- davet kodu
create function public.my_friend_invite_code() returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  c text;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select i.code into c from public.friend_invites i where i.user_id = me;
  if c is not null then return c; end if;
  loop
    select string_agg(substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1), '') into c from generate_series(1, 8);
    exit when not exists (select 1 from public.friend_invites i where i.code = c);
  end loop;
  insert into public.friend_invites (code, user_id) values (c, me);
  return c;
end $$;

/** basket.app/i/<kod> → kullanıcı adı. Gizli profilde de çözülür; engel varsa ya da silinmişse null. */
create function public.resolve_friend_invite(p_code text) returns text
language sql stable security definer set search_path = '' as $$
  select p.username from public.friend_invites i join public.profiles p on p.id = i.user_id
  where i.code = upper(btrim(p_code)) and p.deleted_at is null and not public.blocked_between(p.id, auth.uid())
$$;

-- ---------------------------------------------------------------- arama ve oyuncu profili
/** E5 arama: gizli profiller, engel ilişkisi olanlar ve silinmiş hesaplar çıkmaz (docs/08 §6). */
create function public.search_players(p_query text)
returns table (username text, name text, city text, avatar_path text, relationship text)
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  q text := lower(btrim(coalesce(p_query, '')));
begin
  if me is null then raise exception 'unauthorized'; end if;
  q := ltrim(q, '@');
  if char_length(q) < 2 then return; end if;
  return query
  select p.username, public.player_name(p), c.name, p.avatar_path, public.relationship(me, p.id)
  from public.profiles p join public.cities c on c.id = p.city_id
  where p.deleted_at is null and p.visibility = 'public' and p.id <> me
    and (p.username like replace(replace(q, '%', ''), '_', '\_') || '%' or lower(p.display_name) like '%' || replace(q, '%', '') || '%')
    and not public.blocked_between(p.id, me)
  order by (p.username = q) desc, p.username
  limit 20;
end $$;

/**
 * E2 oyuncu profili. Gizli profil + arkadaş değil: yalnızca kimlik (can_view=false).
 * Doğum tarihi hiçbir zaman dönmez (docs/08 §5).
 */
create function public.player_profile(p_username text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid := public.visible_user(p_username);
  p public.profiles;
  rel text;
  can_view boolean;
  v_period text := public.current_period();
begin
  if me is null then raise exception 'unauthorized'; end if;
  if other is null then return null; end if;
  select * into p from public.profiles x where x.id = other;
  rel := public.relationship(me, other);
  can_view := p.visibility = 'public' or rel in ('friend', 'self');
  return jsonb_build_object(
    'username', p.username, 'name', public.player_name(p), 'avatar_path', p.avatar_path,
    'city', (select c.name from public.cities c where c.id = p.city_id),
    'city_rank', public.rank_of(other, 'city', 'CHALLENGE', v_period, null, null, p.city_id),
    'private', p.visibility = 'private', 'relationship', rel, 'can_view', can_view,
    'totals', case when can_view then jsonb_build_object(
        'challenge', coalesce((select t.total from public.user_totals t where t.user_id = other and t.mode = 'CHALLENGE' and t.period = 'all'), 0),
        'time', coalesce((select t.total from public.user_totals t where t.user_id = other and t.mode = 'ZAMANA_KARSI' and t.period = 'all'), 0),
        'games', (select count(*) from public.attempts a where a.user_id = other and a.status = 'valid')) end,
    'bests', case when can_view then coalesce((
        select jsonb_agg(jsonb_build_object('challenge_id', x.challenge_id, 'best', x.best, 'attempts', x.n) order by x.n desc)
        from (select b.challenge_id, b.score as best,
                     (select count(*) from public.attempts a where a.user_id = other and a.challenge_id = b.challenge_id and a.status = 'valid') as n
              from public.best_scores b join public.challenges ch on ch.id = b.challenge_id and ch.source = 'CATALOG'
              where b.user_id = other and b.period = 'all'
              order by n desc limit 3) x), '[]'::jsonb) end,
    'badges', case when can_view then coalesce((
        select jsonb_agg(jsonb_build_object('period', b.period, 'board', b.board, 'rank', b.rank,
                 'city', case when b.board like 'city:%' then (select c.name from public.cities c where c.id = split_part(b.board, ':', 2)::smallint) end)
                 order by b.period desc, b.rank)
        from (select * from public.season_badges sb where sb.user_id = other order by sb.period desc, sb.rank limit 3) b), '[]'::jsonb) end);
end $$;

-- ---------------------------------------------------------------- engelleme ve şikâyet
/** Engelleme arkadaşlığı ve bekleyen istekleri kaldırır; engellenen, engelleyeni aramada ve tablolarda görmez. */
create function public.block_user(p_username text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select p.id into other from public.profiles p where p.username = lower(btrim(p_username));
  if other is null then raise exception 'not_found'; end if;
  if other = me then raise exception 'self'; end if;
  insert into public.blocks (blocker_id, blocked_id) values (me, other) on conflict do nothing;
  delete from public.friendships where user_low = least(me, other) and user_high = greatest(me, other);
end $$;

/** Şikâyet: 24 saat içinde incelenir (docs/08 §7). Kullanıcı başına günde en fazla 20. */
create function public.report_user(p_username text, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select p.id into other from public.profiles p where p.username = lower(btrim(p_username));
  if other is null then raise exception 'not_found'; end if;
  if (select count(*) from public.reports r where r.reporter_id = me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited';
  end if;
  insert into public.reports (reporter_id, target_user_id, reason) values (me, other, left(btrim(p_reason), 500));
end $$;

-- ---------------------------------------------------------------- şehir değiştirme
/**
 * 30 günde bir (docs/01 §6.8). Profil oluştururken seçilen şehir değişiklik sayılmaz.
 * Skorlar profile bağlı olduğu için tüm zamanlar skorları yeni şehre kendiliğinden taşınır.
 */
create function public.change_city(p_city smallint) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  p public.profiles;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select * into p from public.profiles x where x.id = me for update;
  if not exists (select 1 from public.cities c where c.id = p_city) then raise exception 'unknown_city'; end if;
  if p.city_id = p_city then return p.city_changed_at; end if;
  if p.city_changed_at > p.created_at + interval '1 minute' and p.city_changed_at > now() - interval '30 days' then
    raise exception 'city_locked';
  end if;
  update public.profiles set city_id = p_city, city_changed_at = now() where id = me;
  return now();
end $$;

/** Şehir bir sonraki değişikliğe ne zaman açılır (null: şimdi açık). */
create function public.city_unlock_at() returns timestamptz
language sql stable security definer set search_path = '' as $$
  select case when p.city_changed_at > p.created_at + interval '1 minute' and p.city_changed_at > now() - interval '30 days'
              then p.city_changed_at + interval '30 days' end
  from public.profiles p where p.id = auth.uid()
$$;

-- ---------------------------------------------------------------- hesap silme
/**
 * E10: hesap hemen devre dışı (deleted_at). Tablolardan (deleted_at filtresi), liglerden ve arkadaşlıklardan çıkar.
 * Kurduğu ligler en eski üyeye devredilir, boş kalırsa silinir (docs/08 §8). 30 gün içinde giriş yaparsa geri alınabilir.
 */
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  l record;
  heir uuid;
begin
  if me is null then raise exception 'unauthorized'; end if;
  for l in select x.id from public.leagues x where x.owner_id = me loop
    select m.user_id into heir from public.league_members m
      join public.profiles p on p.id = m.user_id and p.deleted_at is null
      where m.league_id = l.id and m.user_id <> me order by m.joined_at limit 1;
    if heir is null then
      delete from public.leagues where id = l.id;
    else
      update public.leagues set owner_id = heir where id = l.id;
      update public.league_members set role = 'owner' where league_id = l.id and user_id = heir;
    end if;
  end loop;
  delete from public.league_members where user_id = me;
  delete from public.friendships where user_low = me or user_high = me;
  delete from public.friend_invites where user_id = me;
  update public.profiles set deleted_at = now() where id = me;
end $$;

/** 30 gün içinde tekrar giriş yapan kullanıcı silmeyi geri alır. Lig üyelikleri ve arkadaşlıklar geri gelmez. */
create function public.restore_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  update public.profiles set deleted_at = null
    where id = auth.uid() and deleted_at is not null and deleted_at > now() - interval '30 days';
end $$;

/** Gece: 30 günü dolan hesapların auth kaydı silinir; profil ve bütün verisi cascade ile gider. */
create function public.purge_deleted_accounts() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users u using public.profiles p
  where p.id = u.id and p.deleted_at is not null and p.deleted_at < now() - interval '30 days';
$$;

select cron.schedule('purge-deleted-accounts', '45 0 * * *', 'select public.purge_deleted_accounts()');

-- ---------------------------------------------------------------- tablo: engel filtresi
-- Engellenen kullanıcı, engelleyeni hiçbir tabloda göremez (docs/08 §6). Diğer her şey C ile aynı.
create or replace function public.leaderboard(p_scope text, p_mode public.challenge_type, p_period text default 'season',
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
    and not exists (select 1 from public.blocks b where b.blocker_id = r.user_id and b.blocked_id = me)
  order by r.rk;
end $$;

-- ---------------------------------------------------------------- profil fotoğrafı (Storage)
-- avatars/<user_id>/avatar.webp, 512×512 WebP (docs/02 §3.4). Okuma herkese açık; tablolarda gizli oyuncunun
-- avatar_path'i hiç dönmediği için yol bilinmez. Yazma yalnızca kendi klasörüne.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 524288, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "avatars: kendi klasörüne yükler" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: kendi dosyasını günceller" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: kendi dosyasını siler" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------- yetkiler
do $$
declare f text;
begin
  foreach f in array array[
    'public.pair_low(uuid, uuid)', 'public.pair_high(uuid, uuid)', 'public.are_friends(uuid, uuid)',
    'public.blocked_between(uuid, uuid)', 'public.visible_user(text)', 'public.relationship(uuid, uuid)',
    'public.purge_deleted_accounts()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  foreach f in array array[
    'public.send_friend_request(text)', 'public.respond_friend_request(text, boolean)', 'public.remove_friendship(text)',
    'public.my_friends()', 'public.my_friend_requests()', 'public.my_friend_invite_code()', 'public.resolve_friend_invite(text)',
    'public.search_players(text)', 'public.player_profile(text)', 'public.block_user(text)', 'public.report_user(text, text)',
    'public.change_city(smallint)', 'public.city_unlock_at()', 'public.delete_my_account()', 'public.restore_my_account()'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
