import * as Application from 'expo-application';
import { useNetworkState } from 'expo-network';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

import { useSystem } from './system-store';

/** "1.2.10" > "1.2.9": sayısal parça parça karşılaştırma. Eksik parça 0 sayılır. */
export function isOlder(current: string, min: string) {
  const a = current.split('.').map((n) => Number(n) || 0);
  const b = min.split('.').map((n) => Number(n) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d < 0;
  }
  return false;
}

/** F6: mağaza sürümü sunucudaki en düşük sürümün altındaysa uygulama kapanır. Hata/çevrimdışıysa kapatılmaz. */
async function checkMinVersion() {
  const current = Application.nativeApplicationVersion;
  if (!supabase || !current || (Platform.OS !== 'ios' && Platform.OS !== 'android')) return;
  const { data } = await supabase.rpc('min_app_version', { p_platform: Platform.OS });
  if (data) useSystem.getState().set({ updateRequired: isOlder(current, data) });
}

/**
 * F3 ve F6'nın gerçek kaynakları: ağ durumu (expo-network) ve en düşük desteklenen sürüm.
 * Sürüm açılışta ve uygulama öne her geldiğinde kontrol edilir.
 */
export function useSystemMonitor() {
  const net = useNetworkState();
  // iOS'ta isInternetReachable = isConnected; Android'de doğrulanmış internet. Bilinmiyorsa çevrimiçi sayılır.
  const online = net.isInternetReachable ?? net.isConnected ?? true;

  useEffect(() => {
    useSystem.getState().set({ online });
  }, [online]);

  useEffect(() => {
    void checkMinVersion();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void checkMinVersion();
    });
    return () => sub.remove();
  }, []);

  // Bağlantı geri gelince de kontrol (açılışta çevrimdışıysa sorgu yapılamamıştır).
  useEffect(() => {
    if (online) void checkMinVersion();
  }, [online]);
}
