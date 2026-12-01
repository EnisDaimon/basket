import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { exchangeCode } from '@/features/auth/auth-service';
import { useSession } from '@/features/auth/session-store';
import { useTheme } from '@/theme/theme-provider';

/**
 * E-posta doğrulama (A7) ve şifre sıfırlama linklerinin döndüğü yer: …/auth/callback?code=…
 * Kod oturuma çevrilir; sonra profil durumuna göre A8, sekmeler ya da yeni şifre ekranı.
 */
export default function AuthCallback() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { code, error_description } = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const refresh = useSession((s) => s.refresh);
  const [failed, setFailed] = useState(Boolean(error_description) || !code);

  useEffect(() => {
    if (!code || error_description) return;
    let cancelled = false;
    void (async () => {
      const res = await exchangeCode(code);
      if (cancelled) return;
      if (res.error) return setFailed(true);
      const status = await refresh();
      if (res.recovery) router.replace('/auth/new-password');
      else if (status === 'needsProfile') router.replace('/profile-setup');
      else router.replace('/');
    })();
    return () => {
      cancelled = true;
    };
  }, [code, error_description, refresh]);

  if (failed && !code && !error_description) return <Redirect href="/" />;

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      {failed ? (
        <>
          <Text variant="body/m" color="text/secondary" style={styles.center}>
            {t('auth.linkInvalid')}
          </Text>
          <Button label={t('auth.signIn')} onPress={() => router.replace('/email-sign-in')} />
        </>
      ) : (
        <>
          <ActivityIndicator color={colors['brand/primary']} />
          <Text variant="body/m" color="text/secondary">
            {t('auth.callbackLoading')}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  center: { textAlign: 'center' },
});
