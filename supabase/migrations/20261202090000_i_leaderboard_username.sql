-- Sıralama satırına dokununca oyuncu profili açılır: tablo, profili açmak için kullanıcı adını da döndürür.
-- Gizli oyuncu bölgesel tabloda yine kimliksizdir (username null). Dönüş tipi değiştiği için fonksiyon yeniden kurulur.

drop function public.leaderboard(text, public.challenge_type, text, text, uuid, int);

create function public.leaderboard(p_scope text, p_mode public.challenge_type, p_period text default 'season',
  p_challenge text default null, p_league uuid default null, p_limit int default 100)
returns table (rank int, user_id uuid, username text, name text, avatar_path text, score int, games int, change int, is_me boolean, hidden boolean)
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
         case when hid then null else p.username end,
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

revoke execute on function public.leaderboard(text, public.challenge_type, text, text, uuid, int) from public, anon;
grant execute on function public.leaderboard(text, public.challenge_type, text, text, uuid, int) to authenticated;
