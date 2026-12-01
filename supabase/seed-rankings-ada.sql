-- ada hesabına test puanları (model_version = 'seed'). Geri almak için seed-rankings-cleanup.sql.
begin;

create temp table ada_attempts on commit drop as
with me as (select id from public.profiles where username = 'ada'),
ch as (select c.id, c.type, coalesce(c.max_score, c.duration_sec / 2) as cap from public.challenges c where c.source = 'CATALOG'),
slots as (select ch.*, g.k from ch cross join generate_series(1, 3) g(k) where random() < 0.85)
select gen_random_uuid() as id, (select id from me) as user_id, slots.id as challenge_id, slots.type, slots.cap,
       greatest(0, least(cap, round(cap * (0.68 * (0.8 + random() * 0.3)))))::int as score,
       case when k = 3
            then public.season_start() + (random() * extract(epoch from (now() - interval '10 minutes' - public.season_start()))) * interval '1 second'
            else timestamptz '2026-11-02 10:00+03' + random() * interval '27 days'
       end as completed_at
from slots;

insert into public.attempts (id, user_id, challenge_id, mode, score, max_score, made, shots_count, invalid_count, shots,
  started_at, completed_at, status, model_version, app_version)
select id, user_id, challenge_id, type, score, case when type = 'CHALLENGE' then cap end,
       score / 3 + 1, greatest(score / 3 + 3, 10), 0, '[{"t": 2000, "zone": null, "made": true, "valid": true}]'::jsonb,
       completed_at - interval '3 minutes', completed_at, 'valid', 'seed', 'seed'
from ada_attempts;

-- En iyi skor yalnızca yeni skor daha yüksekse değişir (gerçek skorlar korunur).
insert into public.best_scores as b (user_id, challenge_id, period, score, achieved_at, attempt_id)
select distinct on (a.challenge_id, per.p) a.user_id, a.challenge_id, per.p, a.score, a.completed_at, a.id
from ada_attempts a
cross join lateral (values ('all'), (to_char(a.completed_at at time zone 'Europe/Istanbul', 'YYYY-MM'))) per(p)
order by a.challenge_id, per.p, a.score desc, a.completed_at
on conflict (user_id, challenge_id, period) do update
  set score = excluded.score, achieved_at = excluded.achieved_at, attempt_id = excluded.attempt_id
  where excluded.score > b.score;

-- Toplamlar en iyi skorlardan yeniden (submit_attempt ile aynı kural).
insert into public.user_totals as t (user_id, mode, period, total, updated_at)
select b.user_id, c.type, b.period, sum(b.score)::int, max(b.achieved_at)
from public.best_scores b join public.challenges c on c.id = b.challenge_id
where b.user_id = (select id from public.profiles where username = 'ada') and c.source = 'CATALOG'
group by b.user_id, c.type, b.period
on conflict (user_id, mode, period) do update set total = excluded.total, updated_at = excluded.updated_at;

commit;
