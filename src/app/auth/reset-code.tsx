import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { resetPasswordWithCode, sendPasswordReset, type AuthError } from '@/features/auth/auth-service';
import { resetCodeSchema, type ResetCodeValues } from '@/features/auth/schemas';

const MESSAGES: Partial<Record<AuthError, string>> = {
  codeInvalid: 'auth.codeInvalid',
  rateLimited: 'auth.rateLimited',
  samePassword: 'auth.samePassword',
  weakPassword: 'auth.weakPassword',
};

/**
 * A6 devamı · E-postadaki 6 haneli kod + yeni şifre. Kod doğrulanınca oturum açılır ve şifre hemen kaydedilir.
 * Oturum korumalarının dışında (root layout): kod oturumu açınca giriş ekranları kapanır, bu ekran yerinde kalır.
 */
export default function ResetCode() {
  const { t } = useTranslation();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [done, setDone] = useState(false);
  const [resent, setResent] = useState<'ok' | 'rateLimited'>();
  const { control, handleSubmit, setError, formState } = useForm<ResetCodeValues>({
    resolver: zodResolver(resetCodeSchema),
    defaultValues: { code: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ code, password }) => {
    const res = await resetPasswordWithCode(email, code, password);
    if (!res.error) return setDone(true);
    const message = MESSAGES[res.error] ?? 'auth.networkError';
    setError(res.stage === 'password' ? 'password' : 'code', { message });
  });

  return (
    <Screen
      gutter={24}
      contentGap={20}
      header={<NavBar backIcon="close" bare onBack={() => (done ? router.replace('/') : router.back())} />}
      footer={
        done ? (
          <Button label={t('common.continue')} onPress={() => router.replace('/')} />
        ) : (
          <>
            <Button label={t('auth.resetCodeSubmit')} disabled={formState.isSubmitting} onPress={() => void onSubmit()} />
            <Button
              kind="text"
              label={t('auth.resendCode')}
              style={{ alignSelf: 'center' }}
              onPress={async () => {
                const res = await sendPasswordReset(email);
                setResent(res.error ?? 'ok');
              }}
            />
          </>
        )
      }>
      <HeroIcon icon={done ? 'check' : 'lock'} />
      <Text variant="title/l" accessibilityRole="header">
        {t('auth.resetCodeTitle')}
      </Text>
      {done ? (
        <Text variant="body/m" color="text/secondary">
          {t('auth.passwordUpdated')}
        </Text>
      ) : (
        <>
          <Text variant="body/m" color="text/secondary">
            <Trans i18nKey="auth.resetCodeBody" values={{ email }} components={{ b: <Text variant="body/l" /> }} />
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
                autoFocus
                value={field.value}
                onChangeText={(v) => field.onChange(v.replace(/\D/g, ''))}
                onBlur={field.onBlur}
                error={fieldState.error ? t(fieldState.error.message ?? '') : undefined}
                helper={resent === 'ok' ? t('auth.codeResent') : resent === 'rateLimited' ? t('auth.rateLimited') : t('auth.codeHint')}
                helperColor={resent === 'ok' ? 'state/success' : resent === 'rateLimited' ? 'game/invalid' : undefined}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <TextField
                label={t('auth.newPassword')}
                secure
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={() => void onSubmit()}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error ? t(fieldState.error.message ?? '') : undefined}
              />
            )}
          />
        </>
      )}
    </Screen>
  );
}
