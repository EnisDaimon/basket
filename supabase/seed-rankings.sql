-- Sıralama / lig test verisi. Bütün sahte kullanıcılar seed-NN@example.test; silmek için seed-rankings-cleanup.sql.
-- Gerçek hesaplara (ada, testbora) skor yazılmaz; yalnızca liglere ve arkadaşlıklara eklenirler.
begin;

create temp table seed_people (n int, username text, display_name text, city_id smallint, skill numeric, active_now boolean, private boolean) on commit drop;
insert into seed_people values
 (1,'mert.k','Mert Kaya',35,0.92,true,false),
 (2,'zeynep.a','Zeynep Arslan',35,0.88,true,false),
 (3,'can.d','Can Demir',35,0.85,true,false),
 (4,'elif.s','Elif Şahin',35,0.81,true,false),
 (5,'emre.y','Emre Yıldız',35,0.78,true,false),
 (6,'selin.c','Selin Çelik',35,0.76,false,false),
 (7,'burak.o','Burak Öztürk',35,0.73,true,false),
 (8,'deniz.k','Deniz Koç',35,0.70,true,true),
 (9,'ece.t','Ece Tekin',35,0.67,true,false),
 (10,'kaan.a','Kaan Aydın',35,0.64,false,false),
 (11,'irem.p','İrem Polat',35,0.61,true,false),
 (12,'ozan.b','Ozan Bulut',35,0.58,true,false),
 (13,'naz.g','Naz Güneş',35,0.55,true,false),
 (14,'umut.e','Umut Erdem',35,0.51,false,false),
 (15,'defne.k','Defne Kurt',35,0.47,true,false),
 (16,'arda.s','Arda Sezer',35,0.43,true,false),
 (17,'melis.y','Melis Yalçın',35,0.38,true,false),
 (18,'efe.c','Efe Coşkun',35,0.33,false,false),
 (19,'baran.t','Baran Taş',34,0.95,true,false),
 (20,'asli.o','Aslı Özkan',34,0.90,true,false),
 (21,'kerem.u','Kerem Uçar',34,0.84,true,false),
 (22,'nehir.a','Nehir Akın',34,0.79,false,false),
 (23,'yigit.d','Yiğit Duman',34,0.74,true,true),
 (24,'sude.k','Sude Karaca',34,0.69,true,false),
 (25,'alp.e','Alp Ekinci',34,0.63,true,false),
 (26,'lara.b','Lara Başaran',34,0.57,false,false),
 (27,'tuna.g','Tuna Gür',34,0.50,true,false),
 (28,'ada.m','Ada Metin',34,0.44,true,false),
 (29,'berk.a','Berk Altun',6,0.89,true,false),
 (30,'cansu.d','Cansu Doğan',6,0.80,true,false),
 (31,'onur.k','Onur Keskin',6,0.71,false,false),
 (32,'ipek.s','İpek Sarı',6,0.62,true,false),
 (33,'tolga.y','Tolga Yavuz',6,0.53,true,false),
 (34,'gizem.c','Gizem Cengiz',6,0.45,true,false),
 (35,'eren.b','Eren Bozkurt',16,0.86,true,false),
 (36,'duru.a','Duru Aksoy',16,0.60,true,false),
 (37,'kuzey.o','Kuzey Oral',7,0.83,true,false),
 (38,'mina.t','Mina Toprak',7,0.56,false,false),
 (39,'sarp.k','Sarp Kılıç',26,0.77,true,false),
 (40,'yaren.e','Yaren Eren',26,0.49,true,false);

create temp table seed_ids on commit drop as
select s.*, gen_random_uuid() as id from seed_people s;

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated',
       'seed-' || lpad(n::text, 2, '0') || '@example.test', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')),
       now(), now() - interval '40 days', now(), '{"provider":"email","providers":["email"]}', '{}', '', '', '', ''
from seed_ids;

insert into public.profiles (id, username, display_name, birth_date, city_id, visibility, created_at)
select id, username, display_name, date '1996-01-01' + (n * 97 % 3000), city_id,
       (case when private then 'private' else 'public' end)::public.profile_visibility, now() - interval '40 days'
from seed_ids;

-- Denemeler: her oyuncu katalogdaki challenge'ların çoğunu oynamış. Kasım (yalnızca tüm zamanlar) + bu sezon (bugün).
create temp table seed_attempts on commit drop as
with ch as (
  select c.id, c.type, coalesce(c.max_score, (c.duration_sec / 2)) as cap from public.challenges c where c.source = 'CATALOG'
), slots as (
  select s.id as user_id, s.skill, s.active_now, ch.id as challenge_id, ch.type, ch.cap, g.k
  from seed_ids s cross join ch cross join generate_series(1, 3) g(k)
  where random() < 0.8
)
select gen_random_uuid() as id, user_id, challenge_id, type, cap,
       greatest(0, least(cap, round(cap * (skill * (0.75 + random() * 0.3)))))::int as score,
       case when k = 3 and active_now
            then public.season_start() + (random() * extract(epoch from (now() - interval '10 minutes' - public.season_start()))) * interval '1 second'
            else timestamptz '2026-11-02 10:00+03' + random() * interval '27 days'
       end as completed_at
from slots;

insert into public.attempts (id, user_id, challenge_id, mode, score, max_score, made, shots_count, invalid_count, shots,
  started_at, completed_at, status, model_version, app_version)
select id, user_id, challenge_id, type, score, case when type = 'CHALLENGE' then cap end,
       score / 3 + 1, greatest(score / 3 + 3, 10), (random() * 2)::int,
       '[{"t": 2000, "zone": null, "made": true, "valid": true}]'::jsonb,
       completed_at - interval '3 minutes', completed_at, 'valid', 'seed', 'seed'
from seed_attempts;

-- En iyi skorlar: tüm zamanlar + denemenin ayı. Eşitlikte önce ulaşılan.
insert into public.best_scores (user_id, challenge_id, period, score, achieved_at, attempt_id)
select distinct on (a.user_id, a.challenge_id, per.p) a.user_id, a.challenge_id, per.p, a.score, a.completed_at, a.id
from seed_attempts a
cross join lateral (values ('all'), (to_char(a.completed_at at time zone 'Europe/Istanbul', 'YYYY-MM'))) per(p)
order by a.user_id, a.challenge_id, per.p, a.score desc, a.completed_at;

insert into public.user_totals (user_id, mode, period, total, updated_at)
select b.user_id, c.type, b.period, sum(b.score)::int, max(b.achieved_at)
from public.best_scores b join public.challenges c on c.id = b.challenge_id
where b.user_id in (select id from seed_ids) and c.source = 'CATALOG'
group by b.user_id, c.type, b.period;

-- Ligler
create temp table seed_leagues on commit drop as
select gen_random_uuid() as id, 'İzmir Sokak Ligi'::text as name, (select id from public.profiles where username = 'ada') as owner_id
union all
select gen_random_uuid(), 'Cuma Akşamı', (select id from seed_ids where username = 'baran.t');

insert into public.leagues (id, name, owner_id) select id, name, owner_id from seed_leagues;

insert into public.league_members (league_id, user_id, role)
select l.id, l.owner_id, 'owner' from seed_leagues l
union all
select l.id, u.id, 'member' from seed_leagues l
join (select id, username from seed_ids union all select id, username from public.profiles where username in ('ada', 'testbora')) u
  on (l.name = 'İzmir Sokak Ligi' and u.username in ('testbora','mert.k','can.d','elif.s','burak.o','ece.t','irem.p','ozan.b','naz.g','defne.k','arda.s'))
  or (l.name = 'Cuma Akşamı' and u.username in ('ada','asli.o','kerem.u','sude.k','berk.a','eren.b','zeynep.a'))
where u.id <> l.owner_id;

-- Arkadaşlıklar: ada ile 6 kabul edilmiş, 2 gelen istek.
insert into public.friendships (user_low, user_high, status, requested_by, created_at, accepted_at)
select least(a.id, s.id), greatest(a.id, s.id),
       case when s.username in ('kuzey.o','sarp.k') then 'pending' else 'accepted' end,
       case when s.username in ('kuzey.o','sarp.k') then s.id else a.id end,
       now() - interval '10 days',
       case when s.username in ('kuzey.o','sarp.k') then null else now() - interval '9 days' end
from public.profiles a cross join seed_ids s
where a.username = 'ada' and s.username in ('mert.k','zeynep.a','can.d','baran.t','berk.a','irem.p','kuzey.o','sarp.k');

-- Sıra değişimi okları: dünkü sıra = bugünkü sıra ± birkaç basamak (gece 03:00'teki snapshot bunu sıfırlar).
insert into public.rank_snapshots (board, user_id, rank)
select board, user_id, greatest(1, rk + (floor(random() * 9) - 4)::int) from (
  select 'country:TR:' || t.mode || ':' || t.period as board, t.user_id,
         row_number() over (partition by t.mode, t.period order by t.total desc, t.updated_at, t.user_id)::int as rk
  from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period in ('all', public.current_period())
  union all
  select 'city:' || p.city_id || ':' || t.mode || ':' || t.period, t.user_id,
         row_number() over (partition by p.city_id, t.mode, t.period order by t.total desc, t.updated_at, t.user_id)::int
  from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period in ('all', public.current_period())
  union all
  select 'league:' || m.league_id || ':' || t.mode || ':' || t.period, t.user_id,
         row_number() over (partition by m.league_id, t.mode, t.period order by t.total desc, t.updated_at, t.user_id)::int
  from public.user_totals t join public.league_members m on m.user_id = t.user_id
  join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period in ('all', public.current_period())
) x
on conflict (board, user_id) do update set rank = excluded.rank, taken_at = now();

-- Kasım sezonu rozetleri (sezon zaten kapandığı için kapanış kuralıyla elle).
insert into public.season_badges (user_id, period, board, rank)
select user_id, '2026-11', board, rk from (
  select t.user_id, 'country:TR:' || t.mode as board,
         row_number() over (partition by t.mode order by t.total desc, t.updated_at, t.user_id) as rk
  from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period = '2026-11' and t.total > 0
  union all
  select t.user_id, 'city:' || p.city_id || ':' || t.mode,
         row_number() over (partition by p.city_id, t.mode order by t.total desc, t.updated_at, t.user_id)
  from public.user_totals t join public.profiles p on p.id = t.user_id and p.deleted_at is null
  where t.period = '2026-11' and t.total > 0
) x where rk <= 3
on conflict do nothing;

commit;
