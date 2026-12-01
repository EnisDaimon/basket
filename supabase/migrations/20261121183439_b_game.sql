-- B · Oyun: bölgeler, challenge kataloğu, deneme oturumları, denemeler, en iyi skorlar, toplamlar.
-- docs/02 §4–§7, §9 ve docs/07 §1–§3. Skor tablolarına istemci yazamaz; yazma yalnızca
-- start-attempt / submit-attempt Edge Function'larının çağırdığı servis rolü fonksiyonlarıyla olur.

-- ---------------------------------------------------------------- zones
create table public.zones (
  code text primary key,
  value smallint not null check (value between 1 and 3)
);

insert into public.zones (code, value) values
  ('SOL_KOSE_2', 2), ('SOL_KOSE_3', 3), ('SOL_KANAT_2', 2), ('SOL_KANAT_3', 3), ('TEPE_2', 2),
  ('TEPE_3', 3), ('SAG_KANAT_2', 2), ('SAG_KANAT_3', 3), ('SAG_KOSE_2', 2), ('SAG_KOSE_3', 3), ('SERBEST', 1);

alter table public.zones enable row level security;
create policy "zones: herkes okur" on public.zones for select using (true);

-- ---------------------------------------------------------------- challenges
create type public.challenge_type as enum ('CHALLENGE', 'ZAMANA_KARSI');
create type public.challenge_source as enum ('CATALOG', 'CUSTOM');
create type public.difficulty as enum ('KOLAY', 'ORTA', 'ZOR');

create table public.challenges (
  id text primary key check (id ~ '^[a-z0-9-]{3,64}$'),
  type public.challenge_type not null,
  source public.challenge_source not null default 'CATALOG',
  name text not null check (char_length(name) between 1 and 40),
  description text not null default '',
  difficulty public.difficulty not null,
  steps jsonb,                  -- CHALLENGE: [{"zone": "SOL_KOSE_3", "shots": 5}, …] sıralı
  allowed_zones text[],         -- ZAMANA_KARSI: izinli bölgeler
  duration_sec int check (duration_sec between 10 and 1800), -- ZAMANA_KARSI zorunlu, CHALLENGE için isteğe bağlı süre sınırı
  extra_rules jsonb not null default '{}', -- {"no_repeat_zone": true}
  max_score int,                -- CHALLENGE için tetikleyici hesaplar
  version int not null default 1,
  created_by uuid references public.profiles (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'archived')),
  published_at timestamptz not null default now(),
  constraint challenges_shape check (
    (type = 'CHALLENGE' and steps is not null and allowed_zones is null)
    or (type = 'ZAMANA_KARSI' and allowed_zones is not null and duration_sec is not null and steps is null)
  ),
  constraint challenges_owner check ((source = 'CUSTOM') = (created_by is not null))
);

-- Adımları ve bölgeleri doğrular, maksimum skoru hesaplar (katalog ve özel challenge'lar için aynı kural).
create function public.challenges_normalize() returns trigger
language plpgsql set search_path = '' as $$
declare
  s jsonb;
  total int := 0;
begin
  if new.type = 'CHALLENGE' then
    if jsonb_typeof(new.steps) <> 'array' or jsonb_array_length(new.steps) = 0 then
      raise exception 'invalid_steps';
    end if;
    for s in select * from jsonb_array_elements(new.steps) loop
      if (s->>'shots')::int is null or (s->>'shots')::int not between 1 and 50
         or not exists (select 1 from public.zones z where z.code = s->>'zone') then
        raise exception 'invalid_steps';
      end if;
      total := total + (s->>'shots')::int * (select z.value from public.zones z where z.code = s->>'zone');
    end loop;
    new.max_score := total;
  else
    if cardinality(new.allowed_zones) = 0
       or exists (select 1 from unnest(new.allowed_zones) a where a not in (select z.code from public.zones z)) then
      raise exception 'invalid_zones';
    end if;
    new.max_score := null;
  end if;
  return new;
end $$;

create trigger challenges_normalize before insert or update on public.challenges
  for each row execute function public.challenges_normalize();

alter table public.challenges enable row level security;
-- Katalog herkese açık; özel challenge'ı şimdilik yalnızca sahibi görür (D bölümünde düello katılımcıları eklenecek).
create policy "challenges: katalog ve kendi özel challenge'ları" on public.challenges for select
  using (source = 'CATALOG' or created_by = (select auth.uid()));

-- ---------------------------------------------------------------- attempt_sessions
-- Tablolara giren her deneme sunucudan alınan bir oturumla başlar (docs/02 §7). İstemci bu tabloyu görmez.
create table public.attempt_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id text not null references public.challenges (id),
  nonce text not null default replace(gen_random_uuid()::text, '-', ''),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 hours',
  used_at timestamptz
);

create index attempt_sessions_user_idx on public.attempt_sessions (user_id, issued_at desc);
alter table public.attempt_sessions enable row level security;

-- ---------------------------------------------------------------- attempts
create type public.attempt_status as enum ('valid', 'under_review', 'rejected', 'practice');

create table public.attempts (
  id uuid primary key,          -- istemci üretir: bağlantı kopup yeniden gönderilirse aynı deneme
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id text not null references public.challenges (id),
  session_id uuid unique references public.attempt_sessions (id) on delete set null,
  mode public.challenge_type not null,
  score int not null check (score >= 0),
  max_score int,
  made int not null,
  shots_count int not null,
  invalid_count int not null,
  shots jsonb not null,         -- [{"t": ms, "zone": "TEPE_3" | null, "made": bool, "valid": bool}]
  telemetry jsonb not null default '{}',
  model_version text,
  app_version text,
  started_at timestamptz not null,
  completed_at timestamptz not null,
  status public.attempt_status not null,
  review_reason text,
  created_at timestamptz not null default now()
);

create index attempts_user_time_idx on public.attempts (user_id, completed_at desc);
create index attempts_user_challenge_idx on public.attempts (user_id, challenge_id);

alter table public.attempts enable row level security;
create policy "attempts: sahibi okur" on public.attempts for select using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------- best_scores / user_totals
create table public.best_scores (
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id text not null references public.challenges (id),
  period text not null check (period = 'all' or period ~ '^\d{4}-\d{2}$'),
  score int not null,
  achieved_at timestamptz not null,
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  primary key (user_id, challenge_id, period)
);

-- Tablo sırası: skor, sonra skora önce ulaşan (docs/07 §1.3).
create index best_scores_board_idx on public.best_scores (challenge_id, period, score desc, achieved_at);

create table public.user_totals (
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode public.challenge_type not null,
  period text not null check (period = 'all' or period ~ '^\d{4}-\d{2}$'),
  total int not null,
  updated_at timestamptz not null,  -- toplamın bu değere ulaştığı an (eşitlik kuralı)
  primary key (user_id, mode, period)
);

create index user_totals_board_idx on public.user_totals (mode, period, total desc, updated_at);

alter table public.best_scores enable row level security;
alter table public.user_totals enable row level security;
-- Şimdilik yalnızca kendi satırları. Tablolar (şehir/ülke/lig) C bölümünde view'larla açılacak.
create policy "best_scores: sahibi okur" on public.best_scores for select using ((select auth.uid()) = user_id);
create policy "user_totals: sahibi okur" on public.user_totals for select using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------- istatistik view'ı
-- Katalog ekranları ve B3 için: challenge başına deneme sayısı ve en iyi geçerli skor.
create view public.my_challenge_stats with (security_invoker = true) as
  select a.challenge_id,
         count(*)::int as attempts,
         max(a.score) filter (where a.status = 'valid')::int as best_valid,
         max(a.score)::int as best_any
  from public.attempts a
  where a.user_id = (select auth.uid())
  group by a.challenge_id;

-- ---------------------------------------------------------------- sezon dönemi
create function public.current_period() returns text
language sql stable set search_path = '' as $$
  select to_char(now() at time zone 'Europe/Istanbul', 'YYYY-MM')
$$;

-- ---------------------------------------------------------------- puanlama
-- Sunucu skoru şut listesinden yeniden hesaplar; istemcinin skoru yalnızca karşılaştırma için.
-- Dönüş: score, made, counted, invalid, incomplete (yarıda kalmış), suspicious (inceleme sebebi ya da null).
create function public.score_shots(c public.challenges, shots jsonb,
  out score int, out made int, out counted int, out invalid int, out incomplete boolean, out suspicious text)
language plpgsql stable set search_path = '' as $$
declare
  sh jsonb;
  step_i int := 0;
  step_left int;
  steps_n int;
  zone text;
  expected text;
  is_valid boolean;
  is_made boolean;
  t int;
  prev_t int := -1;
  prev_zone text;
  total_shots int := 0;
  no_repeat boolean := coalesce((c.extra_rules->>'no_repeat_zone')::boolean, false);
begin
  score := 0; made := 0; counted := 0; invalid := 0; incomplete := false; suspicious := null;
  if jsonb_typeof(shots) <> 'array' then
    incomplete := true; suspicious := 'malformed'; return;
  end if;

  if c.type = 'CHALLENGE' then
    steps_n := jsonb_array_length(c.steps);
    step_left := (c.steps->0->>'shots')::int;
    select coalesce(sum((s->>'shots')::int), 0) into total_shots from jsonb_array_elements(c.steps) s;
  elsif jsonb_array_length(shots) > c.duration_sec * 2 then
    suspicious := 'too_many_shots';
  end if;

  for sh in select * from jsonb_array_elements(shots) loop
    t := (sh->>'t')::int;
    zone := sh->>'zone';
    is_valid := coalesce((sh->>'valid')::boolean, false);
    is_made := coalesce((sh->>'made')::boolean, false);

    if t is null or t < prev_t then suspicious := coalesce(suspicious, 'time_order'); end if;
    if prev_t >= 0 and t - prev_t < 700 then suspicious := coalesce(suspicious, 'too_fast'); end if;
    prev_t := coalesce(t, prev_t);

    if c.type = 'CHALLENGE' then
      if step_i >= steps_n then
        -- Bütün adımlar bittikten sonra gelen şut olamaz.
        if is_valid then suspicious := coalesce(suspicious, 'extra_shots'); end if;
        invalid := invalid + 1;
        continue;
      end if;
      expected := c.steps->step_i->>'zone';
      if not is_valid or zone is distinct from expected then
        -- Yanlış bölge hak harcamaz (docs/07 §1.2). İstemci geçerli dediyse tutarsızlık.
        if is_valid then suspicious := coalesce(suspicious, 'zone_mismatch'); end if;
        invalid := invalid + 1;
        continue;
      end if;
      counted := counted + 1;
      if is_made then
        made := made + 1;
        score := score + (select z.value from public.zones z where z.code = zone);
      end if;
      step_left := step_left - 1;
      if step_left = 0 then
        step_i := step_i + 1;
        if step_i < steps_n then step_left := (c.steps->step_i->>'shots')::int; end if;
      end if;
    else
      if t > c.duration_sec * 1000 + 3000 then
        -- Süre bitiminden sonra (havadaki şut payı 3 sn) gelen şut sayılmaz.
        invalid := invalid + 1;
        continue;
      end if;
      if not is_valid or zone is null or not (zone = any (c.allowed_zones))
         or (no_repeat and zone = prev_zone) then
        if is_valid then suspicious := coalesce(suspicious, 'zone_mismatch'); end if;
        invalid := invalid + 1;
        if zone is not null then prev_zone := zone; end if;
        continue;
      end if;
      prev_zone := zone;
      counted := counted + 1;
      if is_made then
        made := made + 1;
        score := score + (select z.value from public.zones z where z.code = zone);
      end if;
    end if;
  end loop;

  if c.type = 'CHALLENGE' and counted < total_shots then
    -- Süre sınırı varsa atılmamış şutlar ıska sayılır; yoksa deneme yarıda kalmıştır (docs/07 §1.2–1.3).
    if c.duration_sec is null then incomplete := true; end if;
  end if;
end $$;

-- ---------------------------------------------------------------- start_attempt
create function public.start_attempt(p_user uuid, p_challenge text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s public.attempt_sessions;
begin
  if not exists (select 1 from public.profiles p where p.id = p_user and p.deleted_at is null) then
    raise exception 'no_profile';
  end if;
  if not exists (select 1 from public.challenges c where c.id = p_challenge and c.status = 'active'
                 and (c.source = 'CATALOG' or c.created_by = p_user)) then
    raise exception 'unknown_challenge';
  end if;
  -- Hız sınırı (docs/02 §9): saatte en fazla 60 oturum.
  if (select count(*) from public.attempt_sessions a where a.user_id = p_user and a.issued_at > now() - interval '1 hour') >= 60 then
    raise exception 'rate_limited';
  end if;
  insert into public.attempt_sessions (user_id, challenge_id) values (p_user, p_challenge) returning * into s;
  return jsonb_build_object('session_id', s.id, 'nonce', s.nonce, 'expires_at', s.expires_at);
end $$;

-- ---------------------------------------------------------------- submit_attempt
create function public.submit_attempt(p_user uuid, p jsonb) returns jsonb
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
  end if;

  return jsonb_build_object('id', v_id, 'status', v_status, 'score', r.score, 'max_score', c.max_score,
    'personal_best', v_best, 'previous_best', v_prev, 'review_reason', v_reason);
end $$;

-- ---------------------------------------------------------------- yetkiler
-- Yeni projelerde tablolar Data API rollerine otomatik açılmaz; her şey açıkça verilir.
revoke all on public.zones, public.challenges, public.attempt_sessions, public.attempts,
  public.best_scores, public.user_totals, public.my_challenge_stats from anon, authenticated;

grant select on public.zones, public.challenges to authenticated;
grant select on public.attempts, public.best_scores, public.user_totals, public.my_challenge_stats to authenticated;

revoke execute on function public.challenges_normalize() from public, anon, authenticated;
revoke execute on function public.score_shots(public.challenges, jsonb) from public, anon, authenticated;
revoke execute on function public.start_attempt(uuid, text) from public, anon, authenticated;
revoke execute on function public.submit_attempt(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.start_attempt(uuid, text) to service_role;
grant execute on function public.submit_attempt(uuid, jsonb) to service_role;
grant execute on function public.score_shots(public.challenges, jsonb) to service_role;
grant execute on function public.current_period() to authenticated, service_role;
