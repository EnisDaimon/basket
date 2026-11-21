import { ME } from '@/data/mock-profile';
import { useSession } from '@/features/auth/session-store';

/**
 * Giriş yapan oyuncunun kimliği (ad, kullanıcı adı, şehir). Oturumda profil yoksa (sahte mod, dev giriş) mock değerler.
 * Sıra, sezon ve toplamlar hâlâ mock: B/C bölümlerinde bağlanacak.
 */
export function useMe() {
  const profile = useSession((s) => s.profile);
  if (!profile) return { name: ME.name, firstName: ME.name.split(' ')[0], handle: ME.handle, city: ME.city };
  const name = profile.displayName || profile.username;
  return { name, firstName: profile.displayName ? name.split(' ')[0] : name, handle: profile.username, city: profile.city };
}
