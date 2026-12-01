-- F · Bildirimler (docs/02 §3.6, docs/01 §6.10). Expo push servisi; gönderim veritabanından pg_net ile.
-- Her bildirim önce kullanıcının notification_prefs tercihine bakar. Tetikleyiciler: arkadaşlık isteği, gelen düello,
-- düello sonucu, lig daveti, ligde seni geçti. Ayrıca arkadaşı lige doğrudan davet (C'de ertelenmişti).

create extension if not exists pg_net with schema extensions;

-- ---------------------------------------------------------------- cihaz token'ları
create table public.push_tokens (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[.+\]$'),
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  updated_at timestamptz not null default now()
);
create index push_tokens_user_idx on public.push_tokens (user_id);
alter table public.push_tokens enable row level security;
revoke all on public.push_tokens from anon, authenticated;

/** Uygulama her açılışta çağırır. Aynı cihaz başka hesaba geçtiyse token yeni hesaba taşınır. */
create function public.register_push_token(p_token text, p_platform text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  insert into public.push_tokens (token, user_id, platform) values (p_token, auth.uid(), p_platform)
  on conflict (token) do update set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
end $$;

/** Çıkışta bu cihaza bildirim gitmesin. */
create function public.unregister_push_token(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
$$;

-- ---------------------------------------------------------------- gönderim
create table public.notification_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  url text,
  sent_to int not null default 0,
  request_id bigint,
  created_at timestamptz not null default now()
);
create index notification_log_user_idx on public.notification_log (user_id, created_at desc);
alter table public.notification_log enable row level security;
revoke all on public.notification_log from anon, authenticated;

/**
 * Tercih açıksa kullanıcının bütün cihazlarına gönderir (Expo push API kimlik doğrulama istemez).
 * kind: notification_prefs sütunu (duel_incoming, duel_result, friend_request, league_invite, league_passed, regional_change).
 * url: bildirime dokununca açılacak uygulama rotası.
 */
create function public.notify(p_user uuid, p_kind text, p_title text, p_body text, p_url text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  allowed boolean;
  msgs jsonb;
  n int;
  req bigint;
begin
  execute format('select coalesce((select %I from public.notification_prefs where user_id = $1), true)', p_kind)
    into allowed using p_user;
  if not allowed or exists (select 1 from public.profiles p where p.id = p_user and p.deleted_at is not null) then return; end if;

  select jsonb_agg(jsonb_build_object('to', t.token, 'title', p_title, 'body', p_body, 'sound', 'default',
                                      'data', jsonb_build_object('url', p_url, 'kind', p_kind))), count(*)
    into msgs, n
  from public.push_tokens t where t.user_id = p_user;

  if n > 0 then
    select net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := msgs,
      headers := '{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb) into req;
  end if;
  insert into public.notification_log (user_id, kind, title, body, url, sent_to, request_id)
  values (p_user, p_kind, p_title, p_body, p_url, coalesce(n, 0), req);
end $$;

-- ---------------------------------------------------------------- tetikleyiciler
create function public.on_friend_request() returns trigger
language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if new.status = 'pending' then
    target := case when new.requested_by = new.user_low then new.user_high else new.user_low end;
    perform public.notify(target, 'friend_request', 'Yeni arkadaşlık isteği',
      (select public.player_name(p) from public.profiles p where p.id = new.requested_by) || ' seni arkadaş olarak eklemek istiyor.',
      '/friends?tab=requests');
  end if;
  return new;
end $$;
create trigger friendships_notify after insert on public.friendships for each row execute function public.on_friend_request();

create function public.on_duel_invite() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d public.duels;
begin
  if new.status = 'invited' then
    select * into d from public.duels x where x.id = new.duel_id;
    perform public.notify(new.user_id, 'duel_incoming', 'Düello daveti',
      (select public.player_name(p) from public.profiles p where p.id = d.creator_id) || ' seni düelloya çağırdı: '
        || (select c.name from public.challenges c where c.id = d.challenge_id) || '. 7 gün açık.',
      '/duel/' || new.duel_id);
  end if;
  return new;
end $$;
create trigger duel_participants_notify after insert on public.duel_participants for each row execute function public.on_duel_invite();

create function public.on_duel_finished() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  dp record;
  winner text := (select public.player_name(p) from public.profiles p where p.id = new.winner_id);
  ch text := (select c.name from public.challenges c where c.id = new.challenge_id);
begin
  if new.status = 'finished' and old.status = 'open' then
    for dp in select x.user_id from public.duel_participants x where x.duel_id = new.id and x.status = 'accepted' loop
      perform public.notify(dp.user_id, 'duel_result', 'Düello bitti: ' || ch,
        case when winner is null then 'Kimse skor yapmadı.'
             when dp.user_id = new.winner_id then 'Kazandın! 🏆'
             else 'Düelloyu ' || winner || ' kazandı.' end,
        '/duel/' || new.id);
    end loop;
  end if;
  return new;
end $$;
create trigger duels_notify_finished after update of status on public.duels for each row execute function public.on_duel_finished();

-- ---------------------------------------------------------------- arkadaşı lige davet (C5 "Arkadaşların")
create table public.league_friend_invites (
  league_id uuid not null references public.leagues (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  invited_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (league_id, user_id)
);
alter table public.league_friend_invites enable row level security;
revoke all on public.league_friend_invites from anon, authenticated;

/** Kurucu bir arkadaşını davet eder: bildirim davet linkini açar (katılım yine kodla, 50 üye sınırıyla). */
create function public.invite_friend_to_league(p_league uuid, p_username text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.require_owner(p_league);
  other uuid := public.visible_user(p_username);
  code text;
begin
  if other is null or not public.are_friends(me, other) then raise exception 'not_friend'; end if;
  if public.is_league_member(p_league, other) then return; end if;
  code := public.league_invite_code(p_league);
  insert into public.league_friend_invites (league_id, user_id, invited_by) values (p_league, other, me)
  on conflict (league_id, user_id) do update set created_at = now();
  perform public.notify(other, 'league_invite', 'Lig daveti',
    (select public.player_name(p) from public.profiles p where p.id = me) || ' seni '
      || (select l.name from public.leagues l where l.id = p_league) || ' ligine davet etti.',
    '/l/' || code);
end $$;

create function public.cancel_league_friend_invite(p_league uuid, p_username text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_owner(p_league);
  delete from public.league_friend_invites i using public.profiles p
  where i.league_id = p_league and i.user_id = p.id and p.username = lower(btrim(p_username));
end $$;

/** C5/C6: kurucunun arkadaşları ve davet durumları; bekleyen davetler. */
create function public.league_invite_candidates(p_league uuid)
returns table (username text, name text, invited boolean, invited_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_owner(p_league);
  return query
  select f.username, f.name, i.user_id is not null, i.created_at
  from public.my_friends() f
  join public.profiles p on p.username = f.username
  left join public.league_friend_invites i on i.league_id = p_league and i.user_id = p.id
  where not public.is_league_member(p_league, p.id)
  order by (i.user_id is not null) desc, f.name;
end $$;

-- Katılınca bekleyen davet kapanır.
create function public.on_league_join() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.league_friend_invites where league_id = new.league_id and user_id = new.user_id;
  return new;
end $$;
create trigger league_members_clear_invite after insert on public.league_members for each row execute function public.on_league_join();

-- ---------------------------------------------------------------- "ligde seni geçti" (league_passed)
/**
 * Geçerli bir deneme oyuncunun lig sırasını yükselttiyse, geçtiği kişilere bildirim (bu sezon, challenge/zamana karşı toplamı).
 * user_totals güncellenmeden önceki sıralar submit_attempt'ten gelmediği için tetikleyici eski/yeni toplamla hesaplar.
 */
create function public.on_totals_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  m record;
  passed record;
  who text;
begin
  if new.period = 'all' or new.total <= coalesce(old.total, 0) then return new; end if;
  who := (select public.player_name(p) from public.profiles p where p.id = new.user_id);
  for m in select lm.league_id, l.name from public.league_members lm join public.leagues l on l.id = lm.league_id
           where lm.user_id = new.user_id loop
    -- Önceden önündeydi, şimdi geride kaldı.
    for passed in
      select t.user_id from public.user_totals t join public.league_members x on x.user_id = t.user_id and x.league_id = m.league_id
      where t.mode = new.mode and t.period = new.period and t.user_id <> new.user_id
        and (t.total > coalesce(old.total, 0) or (t.total = coalesce(old.total, 0) and old.total is not null and t.updated_at < old.updated_at))
        and (t.total < new.total)
    loop
      perform public.notify(passed.user_id, 'league_passed', m.name,
        who || ' seni ' || case new.mode when 'CHALLENGE' then 'Challenge' else 'Zamana karşı' end || ' tablosunda geçti.',
        '/league/' || m.league_id);
    end loop;
  end loop;
  return new;
end $$;
create trigger user_totals_league_passed after insert or update of total on public.user_totals for each row execute function public.on_totals_changed();

-- ---------------------------------------------------------------- yetkiler
do $$
declare f text;
begin
  foreach f in array array['public.notify(uuid, text, text, text, text)', 'public.on_friend_request()', 'public.on_duel_invite()',
    'public.on_duel_finished()', 'public.on_league_join()', 'public.on_totals_changed()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['public.register_push_token(text, text)', 'public.unregister_push_token(text)',
    'public.invite_friend_to_league(uuid, text)', 'public.cancel_league_friend_invite(uuid, text)', 'public.league_invite_candidates(uuid)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
