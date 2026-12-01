import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { resolveInvite } from '@/features/friends/invite';
import { resolveInviteCode } from '@/features/friends/social-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/** Derin bağlantı basket.app/i/<kod> (arkadaş daveti, E5) → oyuncu profili. Gizli profilde de çalışır. */
export default function InviteLink() {
  const { colors } = useTheme();
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  // undefined: yükleniyor, null: geçersiz kod.
  const [handle, setHandle] = useState<string | null | undefined>(isSupabaseConfigured ? undefined : (resolveInvite(code) ?? null));

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void resolveInviteCode(code).then((r) => setHandle(r.data ?? null));
  }, [code]);

  if (handle === undefined) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors['surface/base'] }}>
        <ActivityIndicator color={colors['brand/primary']} />
      </View>
    );
  }
  if (!handle) return <Redirect href="/friends/add" />;
  // Profil sayfası birden çok sekmede (paylaşılan rota): davet linki her zaman Profil sekmesinde açılır.
  return <Redirect href={{ pathname: '/(tabs)/(profile)/player/[handle]', params: { handle } }} />;
}
