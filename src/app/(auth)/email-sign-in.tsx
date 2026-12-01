import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInputInstance } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { signInWithEmail } from '@/features/auth/auth-service';
import { signInSchema, type SignInValues } from '@/features/auth/schemas';
import { useSession } from '@/features/auth/session-store';
import { isSupabaseConfigured } from '@/lib/supabase';

/** A5 · E-posta ile giriş. Hatalı bilgide şifre alanında hata halini gösterir. */
export default function EmailSignIn() {
  const { t } = useTranslation();
  const passwordRef = useRef<TextInputInstance>(null);
  const refresh = useSession((s) => s.refresh);
  const devSignIn = useSession((s) => s.devSignIn);
  const { control, handleSubmit, setError, formState } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    const res = await signInWithEmail(email, password);
    if (res.error === 'emailNotConfirmed') {
      router.push({ pathname: '/verify-email', params: { email } });
      return;
    }
    if (res.error) {
      const message = res.error === 'invalidCredentials' ? 'auth.invalidCredentials' : res.error === 'rateLimited' ? 'auth.rateLimited' : 'auth.networkError';
      setError('password', { message });
      return;
    }
    if (!isSupabaseConfigured) return devSignIn();
    // Profili yoksa A8; varsa Stack.Protected sekmelere geçirir.
    if ((await refresh()) === 'needsProfile') router.replace('/profile-setup');
  });

  return (
    <Screen
      header={<NavBar title={t('auth.signInTitle')} />}
      footer={<Button label={t('auth.signIn')} onPress={onSubmit} disabled={formState.isSubmitting} />}>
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
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={() => void onSubmit()}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error ? t(fieldState.error.message ?? '') : undefined}
          />
        )}
      />
      <Button kind="text" label={t('auth.forgotPassword')} onPress={() => router.push('/reset-password')} style={{ alignSelf: 'flex-end' }} />
    </Screen>
  );
}
