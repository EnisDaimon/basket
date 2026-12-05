import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** İdman oyunları (kişisel rekor, sıralamaya girmez): giriş → oyun → sonuç. Sekme çubuğu gizli. */
export default function DrillLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }}>
      <Stack.Screen name="step-back/game" options={{ gestureEnabled: false, contentStyle: { backgroundColor: '#05070F' } }} />
    </Stack>
  );
}
