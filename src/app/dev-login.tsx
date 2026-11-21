import { Redirect } from 'expo-router';
import { useEffect } from 'react';

import { useSession } from '@/features/auth/session-store';

/** Yalnızca geliştirme: demo kullanıcıyla oturum açar (simülatör testleri, derin bağlantı: /dev-login). */
export default function DevLogin() {
  const devSignIn = useSession((s) => s.devSignIn);
  const status = useSession((s) => s.status);
  useEffect(() => {
    if (__DEV__ && status !== 'signedIn') devSignIn();
  }, [devSignIn, status]);
  if (!__DEV__ || status === 'signedIn') return <Redirect href="/" />;
  return null;
}
