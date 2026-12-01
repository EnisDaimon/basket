import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
// Enum'lar kütüphanede `export *` ile geliyor; eslint import/namespace çözemediği için doğrudan alt modülden alınır.
import { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
import { IosAuthorizationStatus } from 'expo-notifications/build/NotificationPermissions.types';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useSession } from '@/features/auth/session-store';
import { useSystem } from '@/features/system/system-store';
import { supabase } from '@/lib/supabase';

// Push bildirimleri (docs/02 §3.6). Sunucu, tercihlere bakıp Expo push servisine gönderir (f_notifications).
// Bu dosya: izin, cihaz token'ının kaydı, uygulama açıkken gösterim ve bildirime dokununca ilgili ekrana gitme.

// Uygulama ön plandayken de banner olarak göster.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

const projectId = (): string | undefined =>
  (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ?? Constants.easConfig?.projectId;

let registeredToken: string | undefined;

/** Token'ı al ve sunucuya kaydet. İzin yoksa ya da EAS proje kimliği tanımlı değilse sessizce çıkar. */
async function registerToken() {
  if (!supabase || Platform.OS === 'web') return;
  const id = projectId();
  if (!id) return; // TODO: `eas init` sonrası projectId gelecek.
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', { name: 'Basket', importance: AndroidImportance.DEFAULT });
    }
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: id });
    registeredToken = token;
    await supabase.rpc('register_push_token', { p_token: token, p_platform: Platform.OS === 'ios' ? 'ios' : 'android' });
  } catch {
    // Simülatör/ağ sorunu: bildirimler gelmez ama uygulama çalışmaya devam eder.
  }
}

/** F2 "İzin ver": sistem penceresini açar; verilirse token kaydedilir. */
export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  const res = current.granted ? current : await Notifications.requestPermissionsAsync();
  const granted = res.granted || res.ios?.status === IosAuthorizationStatus.PROVISIONAL;
  useSystem.getState().set({ notificationsAsked: true, notificationsGranted: granted });
  if (granted) await registerToken();
  return granted;
}

/** Çıkışta bu cihaza artık bildirim gitmesin. */
export async function unregisterPushToken() {
  if (!supabase || !registeredToken) return;
  await supabase.rpc('unregister_push_token', { p_token: registeredToken });
  registeredToken = undefined;
}

/**
 * Kök layout'ta bir kez: giriş yapılınca izin zaten verilmişse token'ı yeniler (yeni cihaz/hesap), bildirime
 * dokununca data.url rotasına gider. Uygulama kapalıyken dokunulan bildirim de açılışta işlenir.
 */
export function usePushNotifications() {
  const userId = useSession((s) => (s.status === 'signedIn' ? s.userId : undefined));

  useEffect(() => {
    if (!userId) return;
    void Notifications.getPermissionsAsync().then((p) => {
      useSystem.getState().set({ notificationsGranted: p.granted });
      if (p.granted) void registerToken();
    });
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const url = response?.notification.request.content.data?.url;
      if (typeof url === 'string' && url.startsWith('/')) {
        router.push(url as Href);
        Notifications.clearLastNotificationResponse();
      }
    };
    open(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [userId]);
}
