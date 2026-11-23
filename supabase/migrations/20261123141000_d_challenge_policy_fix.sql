-- D düzeltmesi: challenges okuma kuralı düello tablolarına istemci yetkisiyle bakıyordu ("permission denied for
-- table duels") ve bu yüzden katalog okuması da düşüyordu. Kontrol yetkili bir yardımcı fonksiyona taşındı.
create function public.in_challenge_duel(p_challenge text, p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.duels d join public.duel_participants dp on dp.duel_id = d.id
                 where d.challenge_id = p_challenge and dp.user_id = p_user and dp.status <> 'declined')
$$;
revoke execute on function public.in_challenge_duel(text, uuid) from public, anon;
grant execute on function public.in_challenge_duel(text, uuid) to authenticated;

drop policy "challenges: katalog, kendi ve düellodaki özel challenge'lar" on public.challenges;
create policy "challenges: katalog, kendi ve düellodaki özel challenge'lar" on public.challenges for select
  using (source = 'CATALOG' or created_by = (select auth.uid()) or public.in_challenge_duel(id, (select auth.uid())));
