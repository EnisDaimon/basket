-- D · Düellolar ve özel challenge'lar (docs/07 §5–§6, docs/02 §4–§5).
-- Özel challenge: premium oluşturur, §5.5 sınırları ve §6 zorluk kuralı sunucuda. Düello: alıcılar arkadaşlardan
-- (en fazla 10), 7 gün, kabulden sonraki geçerli denemelerin en iyisi; süre bitince her 5 dakikada sonuçlanır.

-- ---------------------------------------------------------------- tablolar
create table public.duels (
  id uuid primary key default gen_random_uuid(),
  challenge_id text not null references public.challenges (id),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  ends_at timestamptz not null default now() + interval '7 days',
  status text not null default 'open' check (status in ('open', 'finished')),
  winner_id uuid references public.profiles (id) on delete set null,
  finished_at timestamptz
);
create index duels_open_idx on public.duels (ends_at) where status = 'open';

create table public.duel_participants (
  duel_id uuid not null references public.duels (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('invited', 'accepted', 'declined')),
  invited_at timestamptz not null default now(),
  accepted_at timestamptz,
  attempts int not null default 0,
  best_score int,
  best_at timestamptz,
  primary key (duel_id, user_id)
);
create index duel_participants_user_idx on public.duel_participants (user_id);

alter table public.duels enable row level security;
alter table public.duel_participants enable row level security;
revoke all on public.duels, public.duel_participants from anon, authenticated;

-- ---------------------------------------------------------------- oynama yetkisi
/** Katalog, kendi özel challenge'ın ya da kabul ettiğin açık bir düellonun challenge'ı. */
create function public.can_play(p_user uuid, p_challenge text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.challenges c
    where c.id = p_challenge and c.status = 'active'
      and (c.source = 'CATALOG' or c.created_by = p_user
           or exists (select 1 from public.duels d join public.duel_participants dp on dp.duel_id = d.id
                      where d.challenge_id = c.id and dp.user_id = p_user and dp.status in ('invited', 'accepted'))))
$$;

-- Özel challenge'ı düello katılımcıları da görür (oynamak için tanımı gerekir).
drop policy "challenges: katalog ve kendi özel challenge'ları" on public.challenges;
create policy "challenges: katalog, kendi ve düellodaki özel challenge'lar" on public.challenges for select
  using (source = 'CATALOG' or created_by = (select auth.uid())
         or exists (select 1 from public.duels d join public.duel_participants dp on dp.duel_id = d.id
                    where d.challenge_id = challenges.id and dp.user_id = (select auth.uid()) and dp.status <> 'declined'));

create or replace function public.start_attempt(p_user uuid, p_challenge text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s public.attempt_sessions;
begin
  if not exists (select 1 from public.profiles p where p.id = p_user and p.deleted_at is null) then
    raise exception 'no_profile';
  end if;
  if not public.can_play(p_user, p_challenge) then raise exception 'unknown_challenge'; end if;
  -- Hız sınırı (docs/02 §9): saatte en fazla 60 oturum.
  if (select count(*) from public.attempt_sessions a where a.user_id = p_user and a.issued_at > now() - interval '1 hour') >= 60 then
    raise exception 'rate_limited';
  end if;
  insert into public.attempt_sessions (user_id, challenge_id) values (p_user, p_challenge) returning * into s;
  return jsonb_build_object('session_id', s.id, 'nonce', s.nonce, 'expires_at', s.expires_at);
end $$;

-- ---------------------------------------------------------------- submit_attempt: düelloya işleme
create or replace function public.submit_attempt(p_user uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (p->>'id')::uuid;
  v_practice boolean := coalesce((p->>'practice')::boolean, false);
  v_session uuid := nullif(p->>'session_id', '')::uuid;
  c public.challenges;
  s public.attempt_sessions;
  r record;
  v_status public.attempt_status;
  v_reason text;
  v_prev int;
  v_best boolean := false;
  v_period text := public.current_period();
  per text;
  existing public.attempts;
  v_city smallint;
  v_rank_before int;
  v_rank_after int;
begin
  if v_id is null then raise exception 'missing_id'; end if;

  -- Aynı deneme yeniden gönderildiyse (bağlantı koptu, kuyruktan tekrar) ilk sonucu döndür.
  select * into existing from public.attempts a where a.id = v_id;
  if found then
    if existing.user_id <> p_user then raise exception 'conflict'; end if;
    return jsonb_build_object('id', existing.id, 'status', existing.status, 'score', existing.score,
      'max_score', existing.max_score, 'personal_best', false, 'previous_best', null, 'duplicate', true);
  end if;

  select * into c from public.challenges ch where ch.id = p->>'challenge_id' and public.can_play(p_user, ch.id);
  if not found then raise exception 'unknown_challenge'; end if;

  r := public.score_shots(c, p->'shots');

  if v_practice then
    v_status := 'practice';
  else
    if v_session is null then raise exception 'missing_session'; end if;
    select * into s from public.attempt_sessions a where a.id = v_session and a.user_id = p_user for update;
    if not found or s.challenge_id <> c.id then raise exception 'invalid_session'; end if;
    if s.used_at is not null then raise exception 'session_used'; end if;
    update public.attempt_sessions set used_at = now() where id = s.id;

    if now() > s.expires_at then
      -- 2 saat içinde gönderilmeyen deneme antrenman sayılır (docs/02 §7).
      v_status := 'practice'; v_reason := 'session_expired';
    elsif r.incomplete then
      v_status := 'rejected'; v_reason := 'incomplete';
    elsif r.suspicious is not null then
      v_status := 'under_review'; v_reason := r.suspicious;
    elsif (p->>'score')::int is distinct from r.score then
      v_status := 'under_review'; v_reason := 'score_mismatch';
    else
      v_status := 'valid';
    end if;
  end if;

  insert into public.attempts (id, user_id, challenge_id, session_id, mode, score, max_score, made, shots_count,
    invalid_count, shots, telemetry, model_version, app_version, started_at, completed_at, status, review_reason)
  values (v_id, p_user, c.id, case when v_practice then null else s.id end, c.type, r.score, c.max_score, r.made,
    case when c.type = 'CHALLENGE' then (select coalesce(sum((x->>'shots')::int), 0) from jsonb_array_elements(c.steps) x) else r.counted end,
    r.invalid, p->'shots', coalesce(p->'telemetry', '{}'), p->>'model_version', p->>'app_version',
    coalesce((p->>'started_at')::timestamptz, now()), least(coalesce((p->>'completed_at')::timestamptz, now()), now()),
    v_status, v_reason);

  if v_status = 'valid' then
    select b.score into v_prev from public.best_scores b where b.user_id = p_user and b.challenge_id = c.id and b.period = 'all';
    -- B12 sıra kartı: bu sezon şehir tablosundaki (bölüm toplamı) sıran, denemeden önce ve sonra.
    select pr.city_id into v_city from public.profiles pr where pr.id = p_user;
    if c.source = 'CATALOG' then
      v_rank_before := public.rank_of(p_user, 'city', c.type, v_period, null, null, v_city);
    end if;
    v_best := v_prev is null or r.score > v_prev;

    foreach per in array array['all', v_period] loop
      -- Eşit skor rekor sayılmaz: skora önce ulaşan üstte kalır.
      insert into public.best_scores as b (user_id, challenge_id, period, score, achieved_at, attempt_id)
      values (p_user, c.id, per, r.score, now(), v_id)
      on conflict (user_id, challenge_id, period) do update
        set score = excluded.score, achieved_at = excluded.achieved_at, attempt_id = excluded.attempt_id
        where excluded.score > b.score;

      -- Toplamlar yalnızca katalog challenge'larından (docs/02 §4).
      if c.source = 'CATALOG' then
        insert into public.user_totals as t (user_id, mode, period, total, updated_at)
        select p_user, c.type, per, coalesce(sum(b.score), 0)::int, now()
        from public.best_scores b join public.challenges ch on ch.id = b.challenge_id
        where b.user_id = p_user and b.period = per and ch.source = 'CATALOG' and ch.type = c.type
        on conflict (user_id, mode, period) do update
          set total = excluded.total, updated_at = excluded.updated_at
          where excluded.total <> t.total;
      end if;
    end loop;
    if c.source = 'CATALOG' then
      v_rank_after := public.rank_of(p_user, 'city', c.type, v_period, null, null, v_city);
    end if;

    -- Düellolar (docs/07 §5.2): kabulden sonra yapılan ve süre içindeki geçerli deneme, açık düellolara işlenir.
    -- Eşit skor en iyiyi değiştirmez: skora önce ulaşan önde kalır.
    update public.duel_participants dp
       set attempts = dp.attempts + 1,
           best_score = greatest(coalesce(dp.best_score, -1), r.score),
           best_at = case when dp.best_score is null or r.score > dp.best_score then now() else dp.best_at end
      from public.duels d
     where d.id = dp.duel_id and d.challenge_id = c.id and d.status = 'open' and d.ends_at > now()
       and dp.user_id = p_user and dp.status = 'accepted'
       -- Oturum sunucu saatiyle açılır: istemcinin bildirdiği zamana güvenilmez.
       and dp.accepted_at <= s.issued_at;
  end if;

  return jsonb_build_object('id', v_id, 'status', v_status, 'score', r.score, 'max_score', c.max_score,
    'personal_best', v_best, 'previous_best', v_prev, 'review_reason', v_reason,
    'city', (select ci.name from public.cities ci where ci.id = v_city),
    'city_rank_before', v_rank_before, 'city_rank_after', v_rank_after);
end $$;

-- ---------------------------------------------------------------- zorluk (docs/07 §6)
/**
 * Kolay: orta mesafe ve serbest atış ağırlıklı, en fazla 10 şut. Orta: üçlük içeren ya da 10 şuttan uzun.
 * Zor: ağırlıklı olarak üçlük, süre baskısı ya da 15 şuttan fazla.
 * Zamana karşıda "şut" yerine bölge ve süre: üçlük ağırlıklı ya da "art arda sayılmaz" → zor; üçlük içeren ya da 90 sn+ → orta.
 */
create function public.auto_difficulty(c public.challenges) returns public.difficulty
language plpgsql stable set search_path = '' as $$
declare
  total int := 0;
  threes int := 0;
  s jsonb;
  n3 int;
begin
  if c.type = 'CHALLENGE' then
    for s in select * from jsonb_array_elements(c.steps) loop
      total := total + (s->>'shots')::int;
      if (select z.value from public.zones z where z.code = s->>'zone') = 3 then threes := threes + (s->>'shots')::int; end if;
    end loop;
    if threes * 2 > total or c.duration_sec is not null or total > 15 then return 'ZOR'; end if;
    if threes > 0 or total > 10 then return 'ORTA'; end if;
    return 'KOLAY';
  end if;
  select count(*) into n3 from unnest(c.allowed_zones) a join public.zones z on z.code = a where z.value = 3;
  if n3 * 2 > cardinality(c.allowed_zones) or coalesce((c.extra_rules->>'no_repeat_zone')::boolean, false) then return 'ZOR'; end if;
  if n3 > 0 or c.duration_sec >= 90 then return 'ORTA'; end if;
  return 'KOLAY';
end $$;

-- ---------------------------------------------------------------- özel challenge
/**
 * D5: §5.5 sınırları. p = {type, name, steps?, time_limit_sec?, allowed_zones?, duration_sec?, no_repeat_zone?}.
 * Premium yalnızca oluşturmak için gerekir; abonelik bitse de var olanlar gönderilebilir.
 */
create function public.create_custom_challenge(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  v_type public.challenge_type := (p->>'type')::public.challenge_type;
  v_name text := btrim(coalesce(p->>'name', ''));
  v_steps jsonb := p->'steps';
  v_limit int := nullif(p->>'time_limit_sec', '')::int;
  v_zones text[];
  v_duration int := nullif(p->>'duration_sec', '')::int;
  v_id text;
  c public.challenges;
  total int;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not coalesce((select pr.is_premium from public.profiles pr where pr.id = me and pr.deleted_at is null), false) then
    raise exception 'premium_required';
  end if;
  if char_length(v_name) not between 1 and 30 then raise exception 'invalid_name'; end if;
  if (select count(*) from public.challenges x where x.created_by = me and x.published_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited';
  end if;

  if v_type = 'CHALLENGE' then
    if jsonb_typeof(v_steps) <> 'array' or jsonb_array_length(v_steps) not between 1 and 11 then raise exception 'invalid_steps'; end if;
    if exists (select 1 from jsonb_array_elements(v_steps) s where (s->>'shots')::int not between 1 and 10) then raise exception 'invalid_steps'; end if;
    select sum((s->>'shots')::int) into total from jsonb_array_elements(v_steps) s;
    if total > 50 then raise exception 'invalid_steps'; end if;
    if v_limit is not null and v_limit not in (60, 120, 180, 300) then raise exception 'invalid_time'; end if;
    v_steps := (select jsonb_agg(jsonb_build_object('zone', s->>'zone', 'shots', (s->>'shots')::int)) from jsonb_array_elements(v_steps) s);
  else
    select array_agg(distinct z) into v_zones from jsonb_array_elements_text(p->'allowed_zones') z;
    if coalesce(cardinality(v_zones), 0) = 0 then raise exception 'invalid_zones'; end if;
    if v_duration not in (30, 60, 90, 120) then raise exception 'invalid_time'; end if;
  end if;

  loop
    v_id := 'c-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
    exit when not exists (select 1 from public.challenges x where x.id = v_id);
  end loop;

  -- Bölge ve adımlar challenges_normalize tetikleyicisinde de doğrulanır; maks. skoru o hesaplar.
  insert into public.challenges (id, type, source, name, description, difficulty, steps, allowed_zones, duration_sec, extra_rules, created_by)
  values (v_id, v_type, 'CUSTOM', v_name, '', 'ORTA',
          case when v_type = 'CHALLENGE' then v_steps end,
          case when v_type = 'ZAMANA_KARSI' then v_zones end,
          case when v_type = 'CHALLENGE' then v_limit else v_duration end,
          case when v_type = 'ZAMANA_KARSI' and coalesce((p->>'no_repeat_zone')::boolean, false) then '{"no_repeat_zone": true}'::jsonb else '{}'::jsonb end,
          me)
  returning * into c;
  update public.challenges set difficulty = public.auto_difficulty(c) where id = v_id;
  return v_id;
end $$;

-- ---------------------------------------------------------------- düello
/** D2: alıcılar arkadaşlardan, en fazla 10 (docs/07 §5.1). Gönderen de katılımcıdır. */
create function public.create_duel(p_challenge text, p_usernames text[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  v_id uuid;
  v_users uuid[];
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not exists (select 1 from public.challenges c where c.id = p_challenge and c.status = 'active'
                 and (c.source = 'CATALOG' or c.created_by = me)) then
    raise exception 'unknown_challenge';
  end if;
  select array_agg(distinct p.id) into v_users from public.profiles p
  where p.username = any (select lower(btrim(u)) from unnest(p_usernames) u)
    and p.deleted_at is null and p.id <> me and public.are_friends(me, p.id) and not public.blocked_between(me, p.id);
  if coalesce(cardinality(v_users), 0) = 0 then raise exception 'no_recipients'; end if;
  if cardinality(v_users) > 10 then raise exception 'too_many'; end if;
  if (select count(*) from public.duels d where d.creator_id = me and d.created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited';
  end if;
  insert into public.duels (challenge_id, creator_id) values (p_challenge, me) returning id into v_id;
  insert into public.duel_participants (duel_id, user_id, status, accepted_at) values (v_id, me, 'accepted', now());
  insert into public.duel_participants (duel_id, user_id, status) select v_id, u, 'invited' from unnest(v_users) u;
  return v_id;
end $$;

/** D4: kabul ya da ret. Reddeden katılımcı listesinden çıkar (docs/07 §5.2). */
create function public.respond_duel(p_duel uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'unauthorized'; end if;
  update public.duel_participants dp
     set status = case when p_accept then 'accepted' else 'declined' end,
         accepted_at = case when p_accept then now() end
    from public.duels d
   where d.id = dp.duel_id and dp.duel_id = p_duel and dp.user_id = me and dp.status = 'invited'
     and d.status = 'open' and d.ends_at > now();
  if not found then raise exception 'not_invited'; end if;
end $$;

/** Katılımcının bu düellodaki sırası: en iyi skor, eşitlikte önce ulaşan (oynamayanlar sırasız). */
create function public.duel_rank(p_duel uuid, p_user uuid) returns int
language sql stable security definer set search_path = '' as $$
  select r.rk from (
    select dp.user_id, row_number() over (order by dp.best_score desc, dp.best_at, dp.user_id)::int as rk
    from public.duel_participants dp
    where dp.duel_id = p_duel and dp.status = 'accepted' and dp.best_score is not null) r
  where r.user_id = p_user
$$;

/** D1 listesi. state: incoming (yanıt bekliyor) | active | finished. Reddedilenler görünmez. */
create function public.my_duels()
returns table (id uuid, challenge_id text, from_name text, state text, ends_at timestamptz, finished_at timestamptz,
               participants int, my_best int, my_attempts int, my_rank int, winner_name text, won boolean)
language sql stable security definer set search_path = '' as $$
  select d.id, d.challenge_id,
         (select public.player_name(p) from public.profiles p where p.id = d.creator_id),
         case when d.status = 'finished' then 'finished' when me.status = 'invited' then 'incoming' else 'active' end,
         d.ends_at, d.finished_at,
         (select count(*)::int from public.duel_participants x where x.duel_id = d.id and x.status <> 'declined'),
         me.best_score, me.attempts, public.duel_rank(d.id, me.user_id),
         (select public.player_name(p) from public.profiles p where p.id = d.winner_id),
         d.winner_id = me.user_id
  from public.duel_participants me
  join public.duels d on d.id = me.duel_id
  where me.user_id = auth.uid() and me.status <> 'declined'
    -- Süresi dolup henüz sonuçlanmamış davetler gösterilmez.
    and not (me.status = 'invited' and (d.status = 'finished' or d.ends_at <= now()))
  order by coalesce(d.finished_at, d.ends_at) desc
$$;

/** D3/D4 detay: katılımcılar, en iyi skorlar, sıra. Yalnızca katılımcılar görür. Silinmiş hesap adsız döner. */
create function public.duel_detail(p_duel uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  d public.duels;
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not exists (select 1 from public.duel_participants x where x.duel_id = p_duel and x.user_id = me and x.status <> 'declined') then
    raise exception 'not_member';
  end if;
  select * into d from public.duels x where x.id = p_duel;
  return jsonb_build_object(
    'id', d.id, 'challenge_id', d.challenge_id, 'ends_at', d.ends_at, 'finished_at', d.finished_at,
    'state', case when d.status = 'finished' then 'finished'
                  when (select x.status from public.duel_participants x where x.duel_id = d.id and x.user_id = me) = 'invited' then 'incoming'
                  else 'active' end,
    'from', (select public.player_name(p) from public.profiles p where p.id = d.creator_id),
    'winner', (select case when p.deleted_at is null then public.player_name(p) end from public.profiles p where p.id = d.winner_id),
    'participants', (select jsonb_agg(jsonb_build_object(
        'username', case when p.deleted_at is null then p.username end,
        'name', case when p.deleted_at is null then public.player_name(p) end,
        'status', case when dp.user_id = d.creator_id then 'sender' else dp.status end,
        'best', dp.best_score, 'attempts', dp.attempts, 'is_me', dp.user_id = me,
        'rank', public.duel_rank(d.id, dp.user_id))
      order by dp.best_score desc nulls last, dp.best_at, dp.invited_at)
      from public.duel_participants dp join public.profiles p on p.id = dp.user_id
      where dp.duel_id = d.id and dp.status <> 'declined'));
end $$;

/** Her 5 dakikada: süresi dolan düellolar sonuçlanır (docs/02 §5). TODO: bildirim (development build). */
create function public.finish_duels() returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  with done as (
    update public.duels d set status = 'finished', finished_at = now(),
      winner_id = (select dp.user_id from public.duel_participants dp
                   where dp.duel_id = d.id and dp.status = 'accepted' and dp.best_score is not null
                   order by dp.best_score desc, dp.best_at, dp.user_id limit 1)
    where d.status = 'open' and d.ends_at <= now()
    returning 1)
  select count(*) into n from done;
  return n;
end $$;

select cron.schedule('finish-duels', '*/5 * * * *', 'select public.finish_duels()');

-- Yanıt beklenen düello sayısı (D1 rozeti).
create function public.incoming_duel_count() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.duel_participants dp join public.duels d on d.id = dp.duel_id
  where dp.user_id = auth.uid() and dp.status = 'invited' and d.status = 'open' and d.ends_at > now()
$$;

-- ---------------------------------------------------------------- yetkiler
do $$
declare f text;
begin
  foreach f in array array['public.can_play(uuid, text)', 'public.auto_difficulty(public.challenges)', 'public.finish_duels()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  foreach f in array array[
    'public.create_custom_challenge(jsonb)', 'public.create_duel(text, text[])', 'public.respond_duel(uuid, boolean)',
    'public.duel_rank(uuid, uuid)', 'public.my_duels()', 'public.duel_detail(uuid)', 'public.incoming_duel_count()'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
