import { Redirect } from 'expo-router';
import { useEffect } from 'react';

import { useSession } from '@/features/auth/session-store';

/** Yalnızca geliştirme: demo kullanıcıyla oturum açar (simülatör testleri, derin bağlantı: /dev-login). */
export default function DevLogin() {
  const completeProfile = useSession((s) => s.completeProfile);
  const status = useSession((s) => s.status);
  useEffect(() => {
    if (__DEV__ && status !== 'signedIn') completeProfile({ username: 'deniz.atar', birthDate: '2008-04-12', city: 'Ankara' });
  }, [completeProfile, status]);
  if (!__DEV__ || status === 'signedIn') return <Redirect href="/" />;
  return null;
}
