import { Stack } from 'expo-router';

/** Oyun akışı (B5–B14): tam ekran, sekme çubuğu gizli (docs/03 §2). */
export default function PlayFlowLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#05070F' } }}>
      <Stack.Screen name="game" options={{ gestureEnabled: false }} />
      <Stack.Screen name="verify" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
