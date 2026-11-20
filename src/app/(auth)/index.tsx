import { Redirect } from 'expo-router';

import { isAgeBlocked, useSession } from '@/features/auth/session-store';

/** Oturum yokken giriş noktası: tanıtım → giriş seçenekleri → profil oluşturma. */
export default function AuthEntry() {
  const { onboardingSeen, status, ageBlockedUntil } = useSession();
  if (isAgeBlocked(ageBlockedUntil)) return <Redirect href="/age-gate" />;
  if (status === 'needsProfile') return <Redirect href="/profile-setup" />;
  return <Redirect href={onboardingSeen ? '/sign-in' : '/onboarding'} />;
}
