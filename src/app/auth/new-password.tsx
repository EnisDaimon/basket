import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { updatePassword } from '@/features/auth/auth-service';
import { passwordSchema } from '@/features/auth/schemas';

const schema = z.object({ password: passwordSchema });

/** Şifre sıfırlama linkinden sonra yeni şifre (A6'nın devamı; Figma'da ayrı çizim yok, A6 düzeni). */
export default function NewPassword() {
  const { t } = useTranslation();
  const [done, setDone] = useState(false);
  const { control, handleSubmit, setError, formState } = useForm<{ password: string }>({ resolver: zodResolver(schema), defaultValues: { password: '' } });

  const onSubmit = handleSubmit(async ({ password }) => {
    const res = await updatePassword(password);
    if (res.error) setError('password', { message: res.error === 'rateLimited' ? 'auth.rateLimited' : 'auth.networkError' });
    else setDone(true);
  });

  return (
    <Screen
      gutter={24}
      contentGap={20}
      header={<NavBar backIcon="close" bare onBack={() => router.replace('/')} />}
      footer={
        done ? (
          <Button label={t('common.continue')} onPress={() => router.replace('/')} />
        ) : (
          <Button label={t('auth.savePassword')} disabled={formState.isSubmitting} onPress={() => void onSubmit()} />
        )
      }>
      <HeroIcon icon={done ? 'check' : 'lock'} />
      <Text variant="title/l" accessibilityRole="header">
        {t('auth.newPasswordTitle')}
      </Text>
      <Text variant="body/m" color="text/secondary">
        {done ? t('auth.passwordUpdated') : t('auth.newPasswordBody')}
      </Text>
      {!done ? (
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              label={t('auth.newPassword')}
              secure
              autoComplete="new-password"
              textContentType="newPassword"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
              onSubmitEditing={() => void onSubmit()}
            />
          )}
        />
      ) : null}
    </Screen>
  );
}
