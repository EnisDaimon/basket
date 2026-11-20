import { router } from 'expo-router';

import { useSystem } from '@/features/system/system-store';

/** Oyun girişi. Çevrimdışıysa yalnızca antrenman modu (docs/03 §4, F3 → B14). */
export function startGame(id: string) {
  if (!useSystem.getState().online) router.push({ pathname: '/play/training', params: { id, reason: 'offline' } });
  else router.push({ pathname: '/play/permission', params: { id } });
}
