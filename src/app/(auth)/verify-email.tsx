import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { Linking, Platform } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { resendVerification, verifyEmailCode } from '@/features/auth/auth-service';
import { verifyCodeSchema, type VerifyCodeValues } from '@/features/auth/schemas';
import { useSession } from '@/features/auth/session-store';
import { isSupabaseConfigured } from '@/lib/supabase';

/**
 * A7 · E-posta doğrulama: e-postadaki 6 haneli kod yazılır (link yerine kod: Gmail tarayıcısı tüketemez,
 * e-posta başka cihazda da açılabilir). Doğrulanınca oturum açılır, profil kurulumuna geçilir.
 */
export default function VerifyEmail() {
  const { t } = useTranslation();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const mockNeedsProfile = useSession((s) => s.mockNeedsProfile);
  const [resent, setResent] = useState<'ok' | 'rateLimited'>();
  const refresh = useSession((s) => s.refresh);
  const { control, handleSubmit, setError, formState } = useForm<VerifyCodeValues>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { code: '' },
  });

  const onVerify = handleSubmit(async ({ code }) => {
    if (!isSupabaseConfigured) {
      mockNeedsProfile(email);
      return router.replace('/profile-setup');
    }
    const res = await verifyEmailCode(email, code, 'signup');
    if (res.error) {
      const message = res.error === 'codeInvalid' ? 'auth.codeInvalid' : res.error === 'rateLimited' ? 'auth.rateLimited' : 'auth.networkError';
      return setError('code', { message });
    }
    // Profil yoksa A8; varsa giriş ekranları kapanır ve sekmeler açılır.
    if ((await refresh()) === 'needsProfile') router.replace('/profile-setup');
  });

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
          <Button label={t('auth.verifyCode')} disabled={formState.isSubmitting} onPress={() => void onVerify()} />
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
      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <TextField
            label={t('auth.code')}
            placeholder={t('auth.codePlaceholder')}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={10}
            returnKeyType="done"
            onSubmitEditing={() => void onVerify()}
            value={field.value}
            onChangeText={(v) => field.onChange(v.replace(/\D/g, ''))}
            onBlur={field.onBlur}
            error={fieldState.error ? t(fieldState.error.message ?? '') : undefined}
            helper={t('auth.codeHint')}
          />
        )}
      />
      {resent ? (
        <Text variant="body/s" color={resent === 'ok' ? 'state/success' : 'game/invalid'} accessibilityLiveRegion="polite">
          {t(resent === 'ok' ? 'auth.resent' : 'auth.rateLimited')}
        </Text>
      ) : null}
    </Screen>
  );
}
