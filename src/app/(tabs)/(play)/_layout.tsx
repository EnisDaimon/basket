import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** Oyna sekmesi: B1 → B2/B3 → B4 (sekme çubuğu görünür kalır). */
export default function PlayStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }} />;
}
