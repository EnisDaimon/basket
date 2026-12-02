-- F6 zorunlu güncelleme: platform başına desteklenen en düşük mağaza sürümü.
-- Değer elle güncellenir (yeni native sürüm zorunlu olduğunda). Oturum açmadan da okunur.

create table public.app_versions (
  platform text primary key check (platform in ('ios', 'android')),
  min_version text not null check (min_version ~ '^\d+(\.\d+){0,2}$'),
  updated_at timestamptz not null default now()
);
alter table public.app_versions enable row level security;
revoke all on public.app_versions from anon, authenticated;

insert into public.app_versions (platform, min_version) values ('ios', '1.0.0'), ('android', '1.0.0');

create function public.min_app_version(p_platform text) returns text
language sql stable security definer set search_path = '' as $$
  select v.min_version from public.app_versions v where v.platform = p_platform
$$;

revoke execute on function public.min_app_version(text) from public;
grant execute on function public.min_app_version(text) to anon, authenticated;
