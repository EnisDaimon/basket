-- 13 yaş altı kayıt denemesi (docs/08 §5): profil hiç oluşmadığı için auth kaydı da tutulmaz.
-- Yalnızca profili olmayan kendi kaydını siler; profili olan hesap bu yoldan silinemez (o yol delete_my_account).

create function public.discard_my_signup() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'unauthorized'; end if;
  delete from auth.users u
  where u.id = me and not exists (select 1 from public.profiles p where p.id = u.id);
end $$;

revoke execute on function public.discard_my_signup() from public, anon;
grant execute on function public.discard_my_signup() to authenticated;
