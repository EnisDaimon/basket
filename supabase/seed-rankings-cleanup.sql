-- seed-rankings.sql ve seed-rankings-ada.sql ile eklenen test verisini siler. Gerçek hesaplar ve gerçek denemeler kalır.
begin;
delete from public.leagues where name = 'İzmir Sokak Ligi' and owner_id = (select id from public.profiles where username = 'ada');
delete from auth.users where email like 'seed-%@example.test';  -- profiles, attempts, best_scores, ligler vb. cascade

-- ada: test denemelerini sil, en iyi skorları ve toplamları gerçek denemelerden yeniden kur.
delete from public.attempts where model_version = 'seed';
delete from public.best_scores where user_id = (select id from public.profiles where username = 'ada');
delete from public.user_totals where user_id = (select id from public.profiles where username = 'ada');
insert into public.best_scores (user_id, challenge_id, period, score, achieved_at, attempt_id)
select distinct on (a.challenge_id, per.p) a.user_id, a.challenge_id, per.p, a.score, a.completed_at, a.id
from public.attempts a
cross join lateral (values ('all'), (to_char(a.completed_at at time zone 'Europe/Istanbul', 'YYYY-MM'))) per(p)
where a.user_id = (select id from public.profiles where username = 'ada') and a.status = 'valid'
order by a.challenge_id, per.p, a.score desc, a.completed_at;
insert into public.user_totals (user_id, mode, period, total, updated_at)
select b.user_id, c.type, b.period, sum(b.score)::int, max(b.achieved_at)
from public.best_scores b join public.challenges c on c.id = b.challenge_id
where b.user_id = (select id from public.profiles where username = 'ada') and c.source = 'CATALOG'
group by b.user_id, c.type, b.period;
commit;
