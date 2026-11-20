import { router } from 'expo-router';
import { create } from 'zustand';

// MOCK sistem durumu.
// TODO: online → expo-network useNetworkState; updateRequired → uzaktan yapılandırma (min_supported_version);
//       bildirim izni → expo-notifications (requestPermissionsAsync).

type State = {
  online: boolean;
  updateRequired: boolean;
  notificationsAsked: boolean;
  notificationsGranted: boolean;
  /** Yalnızca geliştirme: boş durumları (F4) göstermek için listeleri boşaltır. */
  demoEmpty: boolean;
  set: (p: Partial<Omit<State, 'set'>>) => void;
};

export const useSystem = create<State>((set) => ({
  online: true,
  updateRequired: false,
  notificationsAsked: false,
  notificationsGranted: false,
  demoEmpty: false,
  set: (p) => set(p),
}));

/** İlk arkadaş isteği / ilk düello / ilk lig katılımında bir kez F2 (docs/03 F-2). */
export function askNotificationsOnce() {
  const s = useSystem.getState();
  if (s.notificationsAsked || s.notificationsGranted) return;
  s.set({ notificationsAsked: true });
  router.push('/notifications-permission');
}

export const useDemoEmpty = () => useSystem((s) => __DEV__ && s.demoEmpty);
