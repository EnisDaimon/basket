import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** Düellolar sekmesi: D1 → D3/D4 ; D1 → D2 ; D1 → D5/D6. */
export const unstable_settings = { anchor: 'duellolar' };

export default function DuelsStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }} />;
}
