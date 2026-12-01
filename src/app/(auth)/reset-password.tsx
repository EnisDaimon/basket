import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { sendPasswordReset } from '@/features/auth/auth-service';
import { resetSchema, type ResetValues } from '@/features/auth/schemas';

/** A6 · Şifre sıfırlama: e-posta → 6 haneli kod gönderilir → kod + yeni şifre (auth/reset-code). */
export default function ResetPassword() {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);
  const [limited, setLimited] = useState(false);
  const { control, handleSubmit, formState } = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { email: '' } });

  const onSubmit = handleSubmit(async ({ email }) => {
    const res = await sendPasswordReset(email);
    setLimited(res.error === 'rateLimited');
    setSent(!res.error);
    // Kod e-postada: kod + yeni şifre ekranına geç (sahte modda da akış aynı).
    if (!res.error) router.push({ pathname: '/auth/reset-code', params: { email: email.trim() } });
  });

  return (
    <Screen
      header={<NavBar title={t('auth.resetTitle')} />}
      footer={<Button label={t('auth.sendLink')} onPress={onSubmit} disabled={formState.isSubmitting} />}>
      <Text variant="body/m" color="text/secondary">
        {t('auth.resetBody')}
      </Text>
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label={t('auth.email')}
            leadingIcon="mail"
            placeholder={t('auth.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoFocus
            returnKeyType="send"
            onSubmitEditing={() => void onSubmit()}
            value={field.value}
            onChangeText={(v) => {
              setSent(false);
              setLimited(false);
              field.onChange(v);
            }}
            onBlur={field.onBlur}
            error={fieldState.error ? t(fieldState.error.message ?? '') : limited ? t('auth.rateLimited') : undefined}
            helper={sent ? t('auth.resetSent') : undefined}
            helperColor="state/success"
          />
        )}
      />
    </Screen>
  );
}
