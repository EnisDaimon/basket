import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** Sıralama sekmesi: C1/C2 → C3 → C4 / C5 / C6. */
export const unstable_settings = { anchor: 'siralama' };

export default function RankingsStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }} />;
}
