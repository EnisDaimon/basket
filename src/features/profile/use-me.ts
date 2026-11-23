import { ME } from '@/data/mock-profile';
import { useSession } from '@/features/auth/session-store';
import { avatarUrl } from '@/features/friends/social-service';

/** Giriş yapan oyuncunun kimliği. Oturumda profil yoksa (sahte mod, dev giriş) mock değerler. */
export function useMe() {
  const profile = useSession((s) => s.profile);
  if (!profile) return { name: ME.name, firstName: ME.name.split(' ')[0], handle: ME.handle, city: ME.city, avatarUri: undefined };
  const name = profile.displayName || profile.username;
  return {
    name,
    firstName: profile.displayName ? name.split(' ')[0] : name,
    handle: profile.username,
    city: profile.city,
    // Her yüklemede dosya adı değişir (avatar-<zaman>.webp), önbellek eski fotoğrafı göstermez.
    avatarUri: avatarUrl(profile.avatarPath),
  };
}
