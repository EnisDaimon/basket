import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInputInstance } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { signUpWithEmail } from '@/features/auth/auth-service';
import { PASSWORD_MIN, signUpSchema, type SignUpValues } from '@/features/auth/schemas';

/** A4 · E-posta ile kayıt. */
export default function EmailSignUp() {
  const { t } = useTranslation();
  const passwordRef = useRef<TextInputInstance>(null);
  const { control, handleSubmit, setError, formState } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    const res = await signUpWithEmail(email, password);
    if (!res.error) router.push({ pathname: '/verify-email', params: { email } });
    else if (res.error === 'emailInUse') setError('email', { message: 'auth.emailInUse' });
    else setError('password', { message: res.error === 'rateLimited' ? 'auth.rateLimited' : 'auth.networkError' });
  });

  return (
    <Screen
      header={<NavBar title={t('auth.signUpTitle')} />}
      footer={<Button label={t('auth.createAccount')} onPress={onSubmit} disabled={formState.isSubmitting} />}>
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
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error ? t(fieldState.error.message ?? '') : undefined}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            ref={passwordRef}
            label={t('auth.password')}
            leadingIcon="lock"
            secure
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={() => void onSubmit()}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error ? t(fieldState.error.message ?? '', { min: PASSWORD_MIN }) : undefined}
          />
        )}
      />
      <Text variant="body/s" color="text/tertiary">
        {t('auth.signUpNote')}
      </Text>
    </Screen>
  );
}
