-- H · Realtime. Veritabanı değişince ilgili kullanıcılara "yenile" sinyali (Broadcast, gizli kanal).
-- Kanal: user:<kullanıcı id>. Her kullanıcı yalnızca kendi kanalını dinleyebilir (realtime.messages RLS).
-- Yük yalnızca kimlik taşır (duel_id / league_id); veri yine yetki kontrollü RPC'lerle çekilir.
-- Olaylar: duels (düello daveti, kabul/ret, skor, bitiş), friends (istek, kabul, silme), league (lig tablosu, üyeler).

/** Kullanıcının kanalına sinyal. Gönderim hatası asıl işlemi bozmasın. */
create function public.rt_signal(p_user uuid, p_event text, p_payload jsonb default '{}'::jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(p_payload, p_event, 'user:' || p_user::text, true);
exception when others then
  null;
end $$;

-- ---------------------------------------------------------------- düellolar
/** Bir düellonun bütün katılımcılarına (kurucu dahil). */
create function public.rt_duel(p_duel uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  for u in select dp.user_id from public.duel_participants dp where dp.duel_id = p_duel
           union select d.creator_id from public.duels d where d.id = p_duel loop
    perform public.rt_signal(u, 'duels', jsonb_build_object('duel_id', p_duel));
  end loop;
end $$;

create function public.on_duel_participant_rt() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.rt_duel(new.duel_id);
  return null;
end $$;
create trigger duel_participants_rt after insert or update on public.duel_participants
  for each row execute function public.on_duel_participant_rt();

create function public.on_duel_rt() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.rt_duel(new.id);
  return null;
end $$;
create trigger duels_rt after update of status on public.duels for each row execute function public.on_duel_rt();

-- ---------------------------------------------------------------- arkadaşlar
create function public.on_friendship_rt() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record := coalesce(new, old);
begin
  perform public.rt_signal(r.user_low, 'friends');
  perform public.rt_signal(r.user_high, 'friends');
  return null;
end $$;
create trigger friendships_rt after insert or update or delete on public.friendships
  for each row execute function public.on_friendship_rt();

-- ---------------------------------------------------------------- lig tabloları
/** Bir ligin bütün üyelerine. */
create function public.rt_league(p_league uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  for u in select m.user_id from public.league_members m where m.league_id = p_league loop
    perform public.rt_signal(u, 'league', jsonb_build_object('league_id', p_league));
  end loop;
end $$;

-- Toplam değişince oyuncunun bütün liglerindeki tablolar güncellenir.
create function public.on_totals_rt() returns trigger
language plpgsql security definer set search_path = '' as $$
declare l uuid;
begin
  if tg_op = 'UPDATE' and new.total is not distinct from old.total then return null; end if;
  for l in select m.league_id from public.league_members m where m.user_id = new.user_id loop
    perform public.rt_league(l);
  end loop;
  return null;
end $$;
create trigger user_totals_rt after insert or update of total on public.user_totals
  for each row execute function public.on_totals_rt();

-- Üye katıldı / ayrıldı / çıkarıldı. Ayrılan da kendi listesini tazelesin.
create function public.on_league_member_rt() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record := coalesce(new, old);
begin
  perform public.rt_league(r.league_id);
  if tg_op = 'DELETE' then
    perform public.rt_signal(old.user_id, 'league', jsonb_build_object('league_id', old.league_id));
  end if;
  return null;
end $$;
create trigger league_members_rt after insert or delete on public.league_members
  for each row execute function public.on_league_member_rt();

-- ---------------------------------------------------------------- yetkiler
do $$
declare f text;
begin
  foreach f in array array['public.rt_signal(uuid, text, jsonb)', 'public.rt_duel(uuid)', 'public.rt_league(uuid)',
    'public.on_duel_participant_rt()', 'public.on_duel_rt()', 'public.on_friendship_rt()', 'public.on_totals_rt()',
    'public.on_league_member_rt()'] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- Gizli kanal yetkisi: yalnızca kendi user:<id> kanalındaki yayınları alabilir. İstemci gönderemez (insert politikası yok).
create policy "own user channel" on realtime.messages
  for select to authenticated
  using (realtime.messages.extension = 'broadcast' and (select realtime.topic()) = 'user:' || (select auth.uid())::text);
