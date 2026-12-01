import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Linking, Platform } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { resendVerification } from '@/features/auth/auth-service';
import { useSession } from '@/features/auth/session-store';
import { isSupabaseConfigured } from '@/lib/supabase';

/** A7 · E-posta doğrulama bekleniyor. Doğrulama linki uygulamayı açar (derin bağlantı). */
export default function VerifyEmail() {
  const { t } = useTranslation();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const mockNeedsProfile = useSession((s) => s.mockNeedsProfile);
  const [resent, setResent] = useState<'ok' | 'rateLimited'>();

  const openMail = () => {
    // iOS: Mail uygulaması. Android'de varsayılan e-posta istemcisi için mailto.
    void Linking.openURL(Platform.OS === 'ios' ? 'message://' : 'mailto:');
  };

  return (
    <Screen
      gutter={24}
      contentGap={24}
      header={<NavBar backIcon="close" bare onBack={() => router.replace('/sign-in')} />}
      footer={
        <>
          <Button kind="outline" label={t('auth.openMailApp')} onPress={openMail} />
          <Button
            kind="text"
            label={t('auth.resend')}
            style={{ alignSelf: 'center' }}
            onPress={async () => {
              const res = await resendVerification(email);
              setResent(res.error ?? 'ok');
            }}
          />
          <Button kind="text" label={t('auth.changeEmail')} style={{ alignSelf: 'center' }} onPress={() => router.back()} />
          {__DEV__ && !isSupabaseConfigured ? (
            <Button
              kind="text"
              label={t('auth.devVerified')}
              style={{ alignSelf: 'center' }}
              onPress={() => {
                mockNeedsProfile(email);
                router.replace('/profile-setup');
              }}
            />
          ) : null}
        </>
      }>
      <HeroIcon icon="mail-send" />
      <Text variant="title/l" accessibilityRole="header">
        {t('auth.verifyTitle')}
      </Text>
      <Text variant="body/m" color="text/secondary">
        <Trans
          i18nKey="auth.verifyBody"
          values={{ email }}
          components={{ b: <Text variant="body/l" /> }}
        />
      </Text>
      {resent ? (
        <Text variant="body/s" color={resent === 'ok' ? 'state/success' : 'game/invalid'} accessibilityLiveRegion="polite">
          {t(resent === 'ok' ? 'auth.resent' : 'auth.rateLimited')}
        </Text>
      ) : null}
    </Screen>
  );
}
