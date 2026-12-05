import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme-provider';

/** Form analizi akışı: giriş → çekim (video ya da canlı) → sonuç. Sekme çubuğu gizli. */
export default function FormFlowLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }}>
      <Stack.Screen name="capture" options={{ contentStyle: { backgroundColor: '#05070F' } }} />
    </Stack>
  );
}
