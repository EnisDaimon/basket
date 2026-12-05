import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** İdman sekmesi: Şut, Dribbling, Dayanıklılık. */
export const unstable_settings = { anchor: 'idman' };

export default function TrainingStack() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }} />;
}
