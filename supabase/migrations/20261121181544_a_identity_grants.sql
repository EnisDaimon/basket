-- Yeni projelerde public tablolar Data API rollerine otomatik açılmıyor; yetkiler açıkça ve en az düzeyde verilir.
-- RLS politikaları satırı, bu yetkiler sütunu/işlemi sınırlar.
revoke all on public.cities, public.profiles, public.notification_prefs from anon, authenticated;

-- Şehirler: herkes okur (A8 giriş öncesi de gerekebilir).
grant select on public.cities to anon, authenticated;

-- Profil: sahibi okur (RLS), yalnızca A8 alanlarıyla oluşturur.
-- is_premium, city_changed_at, deleted_at, created_at varsayılanlarda kalır; istemci yazamaz.
grant select on public.profiles to authenticated;
grant insert (id, username, display_name, birth_date, city_id) on public.profiles to authenticated;
grant update (display_name, avatar_path, visibility, analytics_opt_out) on public.profiles to authenticated;

-- Bildirim tercihleri: satırı tetikleyici açar; sahibi okur ve anahtarları günceller.
grant select on public.notification_prefs to authenticated;
grant update (duel_incoming, duel_result, friend_request, league_invite, league_passed, regional_change, updated_at) on public.notification_prefs to authenticated;
