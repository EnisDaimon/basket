import * as Linking from 'expo-linking';
import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useSession } from './session-store';

/** Giriş gerektiren davet linkleri: lig (/l/<kod>) ve arkadaş (/i/<kod>). */
const INVITE_PATH = /^\/?(l|i)\/([A-Za-z0-9]+)\/?$/;

/**
 * Oturum yokken açılan davet linki, korumalı rota yüzünden karşılama ekranına düşer.
 * Link burada saklanır; giriş ya da kayıt tamamlanınca (signedIn) o ekran açılır (docs/03 A-1, 5. adım).
 */
export function usePendingInviteLink() {
  const url = Linking.useLinkingURL();
  const status = useSession((s) => s.status);
  const pending = useRef<string | undefined>(undefined);
  const seen = useRef<string | null>(null);

  // Oturum durumu belli olunca gelen linke bakılır. Oturum açıksa linki router zaten açar.
  useEffect(() => {
    if (!url || status === 'loading' || seen.current === url) return;
    seen.current = url;
    if (status === 'signedIn') return;
    const m = INVITE_PATH.exec(Linking.parse(url).path ?? '');
    if (m) pending.current = `/${m[1]}/${m[2]}`;
  }, [url, status]);

  useEffect(() => {
    if (status !== 'signedIn' || !pending.current) return;
    const href = pending.current as Href;
    pending.current = undefined;
    // Korumalı yığın sekmelere geçtikten sonra açılsın.
    setTimeout(() => router.push(href), 0);
  }, [status]);
}
