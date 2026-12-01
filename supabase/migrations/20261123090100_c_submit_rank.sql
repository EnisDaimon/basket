-- C · submit_attempt artık şehir sırasını da döndürür (B12 "X. sıraya yükseldin" kartı).
-- Ayrıca zamanlanmış işler (pg_cron, UTC): gece sıra anlık görüntüsü, saatlik sezon kapanışı kontrolü,
-- gece süresi geçmiş deneme oturumu ve davet temizliği (docs/02 §5).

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

  select * into c from public.challenges ch where ch.id = p->>'challenge_id' and (ch.source = 'CATALOG' or ch.created_by = p_user);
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
  end if;

  return jsonb_build_object('id', v_id, 'status', v_status, 'score', r.score, 'max_score', c.max_score,
    'personal_best', v_best, 'previous_best', v_prev, 'review_reason', v_reason,
    'city', (select ci.name from public.cities ci where ci.id = v_city),
    'city_rank_before', v_rank_before, 'city_rank_after', v_rank_after);
end $$;

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

create function public.cleanup_expired() returns void
language sql security definer set search_path = '' as $$
  delete from public.attempt_sessions s where s.used_at is null and s.expires_at < now() - interval '1 day';
  delete from public.league_invites i where i.expires_at < now() - interval '7 days' or i.revoked_at < now() - interval '7 days';
$$;
revoke execute on function public.cleanup_expired() from public, anon, authenticated;

-- 00:00 UTC = 03:00 Türkiye.
select cron.schedule('rank-snapshots', '0 0 * * *', 'select public.snapshot_ranks()');
select cron.schedule('close-season', '5 * * * *', 'select public.close_previous_season()');
select cron.schedule('cleanup-expired', '30 0 * * *', 'select public.cleanup_expired()');
