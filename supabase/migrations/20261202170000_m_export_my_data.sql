-- KVKK veri dışa aktarma (docs/08 §8): kullanıcının bütün verisi tek JSON. Uygulama dosyaya yazıp paylaşım menüsüyle verir.
-- Başka kullanıcılar kimlik (uuid) yerine kullanıcı adıyla görünür; onların verisi eklenmez.
-- İç kayıtlar (oturum nonce'ları, sıra anlık görüntüleri) kişisel veri değil, dahil edilmez.

create function public.export_my_data() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  uname text;
begin
  if me is null then raise exception 'unauthorized'; end if;
  select p.username into uname from public.profiles p where p.id = me;
  return jsonb_build_object(
    'exported_at', now(),
    'account', (select jsonb_build_object('email', u.email, 'created_at', u.created_at, 'last_sign_in_at', u.last_sign_in_at)
                from auth.users u where u.id = me),
    'profile', (select to_jsonb(p) - 'id' || jsonb_build_object('city', c.name)
                from public.profiles p left join public.cities c on c.id = p.city_id where p.id = me),
    'attempts', coalesce((select jsonb_agg(to_jsonb(a) - 'user_id' order by a.completed_at) from public.attempts a where a.user_id = me), '[]'),
    'best_scores', coalesce((select jsonb_agg(to_jsonb(b) - 'user_id') from public.best_scores b where b.user_id = me), '[]'),
    'totals', coalesce((select jsonb_agg(to_jsonb(t) - 'user_id') from public.user_totals t where t.user_id = me), '[]'),
    'season_badges', coalesce((select jsonb_agg(to_jsonb(s) - 'user_id') from public.season_badges s where s.user_id = me), '[]'),
    'custom_challenges', coalesce((select jsonb_agg(to_jsonb(c) - 'created_by') from public.challenges c where c.created_by = me), '[]'),
    'duels', coalesce((select jsonb_agg(jsonb_build_object(
                 'duel_id', d.id, 'challenge_id', d.challenge_id, 'created_at', d.created_at, 'ends_at', d.ends_at,
                 'status', d.status, 'created_by_me', d.creator_id = me, 'won', d.winner_id = me,
                 'my_status', dp.status, 'my_attempts', dp.attempts, 'my_best_score', dp.best_score, 'my_best_at', dp.best_at)
               order by d.created_at)
               from public.duel_participants dp join public.duels d on d.id = dp.duel_id where dp.user_id = me), '[]'),
    'friendships', coalesce((select jsonb_agg(jsonb_build_object(
                 'username', o.username, 'status', f.status, 'requested_by_me', f.requested_by = me,
                 'created_at', f.created_at, 'accepted_at', f.accepted_at))
               from public.friendships f
               join public.profiles o on o.id = case when f.user_low = me then f.user_high else f.user_low end
               where me in (f.user_low, f.user_high)), '[]'),
    'blocked_users', coalesce((select jsonb_agg(jsonb_build_object('username', o.username, 'created_at', b.created_at))
               from public.blocks b join public.profiles o on o.id = b.blocked_id where b.blocker_id = me), '[]'),
    'reports_sent', coalesce((select jsonb_agg(jsonb_build_object('username', o.username, 'reason', r.reason, 'created_at', r.created_at))
               from public.reports r left join public.profiles o on o.id = r.target_user_id where r.reporter_id = me), '[]'),
    'leagues', coalesce((select jsonb_agg(jsonb_build_object('name', l.name, 'role', m.role, 'joined_at', m.joined_at))
               from public.league_members m join public.leagues l on l.id = m.league_id where m.user_id = me), '[]'),
    'friend_invite_code', (select i.code from public.friend_invites i where i.user_id = me),
    'notification_prefs', (select to_jsonb(n) - 'user_id' from public.notification_prefs n where n.user_id = me),
    'push_devices', coalesce((select jsonb_agg(jsonb_build_object('platform', t.platform, 'updated_at', t.updated_at))
               from public.push_tokens t where t.user_id = me), '[]'),
    'notifications', coalesce((select jsonb_agg(jsonb_build_object('kind', n.kind, 'title', n.title, 'body', n.body, 'created_at', n.created_at)
               order by n.created_at) from public.notification_log n where n.user_id = me), '[]'),
    'subscription_events', coalesce((select jsonb_agg(jsonb_build_object('type', e.type, 'received_at', e.received_at) order by e.received_at)
               from public.revenuecat_events e where e.app_user_id = me::text), '[]')
  );
end $$;

revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
