import { Redirect, useLocalSearchParams } from 'expo-router';

import { resolveInvite } from '@/features/friends/invite';

/** Derin bağlantı basket.app/i/<kod> (arkadaş daveti, E5) → oyuncu profili. */
export default function InviteLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const handle = resolveInvite(code);
  if (!handle) return <Redirect href="/friends/add" />;
  return <Redirect href={{ pathname: '/player/[handle]', params: { handle } }} />;
}
