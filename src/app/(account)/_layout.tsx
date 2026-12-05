import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** Profil yığını (sağ üstteki profil resminden açılır): E1 → E2/E3/E4/E6 ve alt sayfaları. */
export const unstable_settings = { anchor: 'profil' };

export default function ProfileStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }} />;
}
