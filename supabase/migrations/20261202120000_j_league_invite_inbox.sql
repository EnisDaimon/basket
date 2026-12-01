-- J · Lig davetleri uygulama içinde. Kurucu arkadaşını davet edince (invite_friend_to_league) davet edilen bunu
-- push bildirimi gelmese de Ligler sekmesinde görür; buradan katılır ya da reddeder. Davet listesi değişince
-- iki tarafa da "league" sinyali gider (Ligler sekmesi ve lig ayarlarındaki bekleyen davetler tazelenir).

/** Bana gelen, henüz üyesi olmadığım liglerin davetleri. */
create function public.my_league_invites()
returns table (league_id uuid, name text, inviter text, members int, invited_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select l.id, l.name, public.player_name(p),
         (select count(*)::int from public.league_members m where m.league_id = l.id), i.created_at
  from public.league_friend_invites i
  join public.leagues l on l.id = i.league_id
  join public.profiles p on p.id = i.invited_by and p.deleted_at is null
  where i.user_id = (select auth.uid()) and not public.is_league_member(l.id, i.user_id)
  order by i.created_at desc
$$;

/** Daveti kabul et: davet koduna gerek yok, davetin kendisi yetki. 50 üye sınırı join_league ile aynı. */
create function public.accept_league_invite(p_league uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'unauthorized'; end if;
  if not exists (select 1 from public.league_friend_invites i where i.league_id = p_league and i.user_id = me) then
    raise exception 'invalid_invite';
  end if;
  perform 1 from public.leagues l where l.id = p_league for update; -- aynı anda katılımlarda üye sınırı aşılmasın
  if public.is_league_member(p_league, me) then
    delete from public.league_friend_invites where league_id = p_league and user_id = me;
    return p_league;
  end if;
  if (select count(*) from public.league_members m where m.league_id = p_league) >= 50 then raise exception 'league_full'; end if;
  insert into public.league_members (league_id, user_id) values (p_league, me); -- league_members_clear_invite daveti kapatır
  return p_league;
end $$;

create function public.decline_league_invite(p_league uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unauthorized'; end if;
  delete from public.league_friend_invites where league_id = p_league and user_id = auth.uid();
end $$;

-- ---------------------------------------------------------------- realtime
create function public.on_league_friend_invite_rt() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record := coalesce(new, old);
begin
  perform public.rt_signal(r.user_id, 'league', jsonb_build_object('league_id', r.league_id));
  perform public.rt_signal(r.invited_by, 'league', jsonb_build_object('league_id', r.league_id));
  return null;
end $$;
create trigger league_friend_invites_rt after insert or update or delete on public.league_friend_invites
  for each row execute function public.on_league_friend_invite_rt();

-- ---------------------------------------------------------------- yetkiler
revoke execute on function public.on_league_friend_invite_rt() from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array['public.my_league_invites()', 'public.accept_league_invite(uuid)', 'public.decline_league_invite(uuid)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
