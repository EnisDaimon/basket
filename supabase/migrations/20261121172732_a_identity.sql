-- A · Kimlik: şehirler, profiller, bildirim tercihleri (docs/02 §4, docs/08).
-- Okumalar RLS altında; skor/premium gibi kritik alanlar istemciden yazılamaz.

-- ---------------------------------------------------------------- cities
create table public.cities (
  id smallint primary key,          -- plaka kodu
  name text not null unique
);

insert into public.cities (id, name) values
  (1, 'Adana'),
  (2, 'Adıyaman'),
  (3, 'Afyonkarahisar'),
  (4, 'Ağrı'),
  (5, 'Amasya'),
  (6, 'Ankara'),
  (7, 'Antalya'),
  (8, 'Artvin'),
  (9, 'Aydın'),
  (10, 'Balıkesir'),
  (11, 'Bilecik'),
  (12, 'Bingöl'),
  (13, 'Bitlis'),
  (14, 'Bolu'),
  (15, 'Burdur'),
  (16, 'Bursa'),
  (17, 'Çanakkale'),
  (18, 'Çankırı'),
  (19, 'Çorum'),
  (20, 'Denizli'),
  (21, 'Diyarbakır'),
  (22, 'Edirne'),
  (23, 'Elazığ'),
  (24, 'Erzincan'),
  (25, 'Erzurum'),
  (26, 'Eskişehir'),
  (27, 'Gaziantep'),
  (28, 'Giresun'),
  (29, 'Gümüşhane'),
  (30, 'Hakkâri'),
  (31, 'Hatay'),
  (32, 'Isparta'),
  (33, 'Mersin'),
  (34, 'İstanbul'),
  (35, 'İzmir'),
  (36, 'Kars'),
  (37, 'Kastamonu'),
  (38, 'Kayseri'),
  (39, 'Kırklareli'),
  (40, 'Kırşehir'),
  (41, 'Kocaeli'),
  (42, 'Konya'),
  (43, 'Kütahya'),
  (44, 'Malatya'),
  (45, 'Manisa'),
  (46, 'Kahramanmaraş'),
  (47, 'Mardin'),
  (48, 'Muğla'),
  (49, 'Muş'),
  (50, 'Nevşehir'),
  (51, 'Niğde'),
  (52, 'Ordu'),
  (53, 'Rize'),
  (54, 'Sakarya'),
  (55, 'Samsun'),
  (56, 'Siirt'),
  (57, 'Sinop'),
  (58, 'Sivas'),
  (59, 'Tekirdağ'),
  (60, 'Tokat'),
  (61, 'Trabzon'),
  (62, 'Tunceli'),
  (63, 'Şanlıurfa'),
  (64, 'Uşak'),
  (65, 'Van'),
  (66, 'Yozgat'),
  (67, 'Zonguldak'),
  (68, 'Aksaray'),
  (69, 'Bayburt'),
  (70, 'Karaman'),
  (71, 'Kırıkkale'),
  (72, 'Batman'),
  (73, 'Şırnak'),
  (74, 'Bartın'),
  (75, 'Ardahan'),
  (76, 'Iğdır'),
  (77, 'Yalova'),
  (78, 'Karabük'),
  (79, 'Kilis'),
  (80, 'Osmaniye'),
  (81, 'Düzce');

alter table public.cities enable row level security;
create policy "cities: herkes okur" on public.cities for select using (true);

-- ---------------------------------------------------------------- profiles
create type public.profile_visibility as enum ('public', 'private');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- TODO(karar): kullanıcı adı kuralı. Şimdilik 3–20, a-z 0-9 . _ (src/features/auth/schemas.ts ile aynı).
  username text not null unique check (username ~ '^[a-z0-9._]{3,20}$'),
  display_name text check (char_length(display_name) between 1 and 32),
  avatar_path text,
  birth_date date not null,
  city_id smallint not null references public.cities (id),
  city_changed_at timestamptz not null default now(),
  is_premium boolean not null default false,
  visibility public.profile_visibility not null default 'public',
  analytics_opt_out boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create index profiles_city_idx on public.profiles (city_id);

-- 13 yaş sınırı (docs/08 §5). CHECK içinde now() kullanılamadığı için tetikleyici.
create function public.enforce_min_age() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.birth_date > (current_date - interval '13 years') then
    raise exception 'under_minimum_age' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger profiles_min_age before insert or update of birth_date on public.profiles
  for each row execute function public.enforce_min_age();

alter table public.profiles enable row level security;

-- Tam satırı yalnızca sahibi okur (doğum tarihi, analitik tercihi gizli).
-- Diğer oyuncular için alanları kısıtlı bir view gelecek (C/E bölümleri).
create policy "profiles: sahibi okur" on public.profiles for select
  using ((select auth.uid()) = id);

create policy "profiles: kendi profilini oluşturur" on public.profiles for insert
  with check ((select auth.uid()) = id and is_premium = false);

create policy "profiles: sahibi günceller" on public.profiles for update
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Sütun düzeyinde yetki: is_premium (yalnızca RevenueCat webhook'u), city (change-city, 30 gün kuralı),
-- username ve birth_date (değişmez) istemciden güncellenemez.
revoke update on public.profiles from authenticated, anon;
grant update (display_name, avatar_path, visibility, analytics_opt_out) on public.profiles to authenticated;

-- ---------------------------------------------------------------- kullanıcı adı kontrolü
-- A8'deki anlık kontrol. Profil tablosunu açmadan yalnızca müsaitlik ve öneri döner.
create function public.check_username(candidate text)
returns table (available boolean, suggestions text[])
language plpgsql stable security definer set search_path = '' as $$
declare
  u text := lower(candidate);
  s text[] := '{}';
  c text;
begin
  if u !~ '^[a-z0-9._]{3,20}$' then
    return query select false, s;
    return;
  end if;
  if not exists (select 1 from public.profiles p where p.username = u) and u <> all (array['admin','basket','destek','support']) then
    return query select true, s;
    return;
  end if;
  foreach c in array array[u || '.oyun', u || (extract(year from now())::int % 100)::text, u || '_34', u || '.b'] loop
    if char_length(c) <= 20 and not exists (select 1 from public.profiles p where p.username = c) then
      s := s || c;
    end if;
    exit when array_length(s, 1) = 3;
  end loop;
  return query select false, s;
end $$;

revoke execute on function public.check_username(text) from public, anon;
grant execute on function public.check_username(text) to authenticated;

-- ---------------------------------------------------------------- notification_prefs
create table public.notification_prefs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  duel_incoming boolean not null default true,
  duel_result boolean not null default true,
  friend_request boolean not null default true,
  league_invite boolean not null default true,
  league_passed boolean not null default true,
  regional_change boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.notification_prefs enable row level security;
create policy "notification_prefs: sahibi okur" on public.notification_prefs for select using ((select auth.uid()) = user_id);
create policy "notification_prefs: sahibi günceller" on public.notification_prefs for update
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Profil oluşunca varsayılan tercihler.
create function public.create_default_prefs() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notification_prefs (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger profiles_default_prefs after insert on public.profiles
  for each row execute function public.create_default_prefs();
