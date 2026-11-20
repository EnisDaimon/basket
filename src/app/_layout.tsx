import '@/i18n';

import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
} from '@expo-google-fonts/barlow-condensed';
import { SpaceGrotesk_400Regular, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useSession } from '@/features/auth/session-store';
import { ErrorView, ForceUpdate } from '@/features/system/system-screens';
import { useSystem } from '@/features/system/system-store';
import { ThemeProvider, useTheme } from '@/theme/theme-provider';

// A1 · Açılış: yerel splash (app.json → expo-splash-screen). Fontlar yüklenince kapanır.
void SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { scheme, colors } = useTheme();
  const signedIn = useSession((s) => s.status === 'signedIn');
  const updateRequired = useSystem((s) => s.updateRequired);
  // F6: desteklenmeyen sürümde uygulamanın tamamı kapanır.
  if (updateRequired) return <ForceUpdate />;
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors['surface/base'] } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="play" options={{ gestureEnabled: false }} />
          <Stack.Screen name="l/[code]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="i/[code]" />
          <Stack.Screen name="premium" options={{ presentation: 'modal' }} />
          <Stack.Screen name="notifications-permission" options={{ presentation: 'modal' }} />
          <Stack.Screen name="dev/states" />
          <Stack.Screen name="dev/components" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Screen name="dev-login" />
      </Stack>
    </>
  );
}

/** F5 · Beklenmeyen hata: rota ağacının yerine genel hata ekranı. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <ThemeProvider>
      <ErrorView onRetry={() => void retry()} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_700Bold,
  });

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}
