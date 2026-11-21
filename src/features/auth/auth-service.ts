import * as Linking from 'expo-linking';

import { CITIES } from '@/data/cities';
import { supabase } from '@/lib/supabase';

import * as mock from './mock-auth-service';

// Supabase Auth (docs/02 §3.5). .env yoksa aynı imzalı sahte servise düşer.

export type AuthError = mock.AuthError | 'emailNotConfirmed' | 'unavailable' | 'rateLimited';

/**
 * Doğrulama ve sıfırlama linklerinin döneceği adres. Expo Go'da exp://…/--/auth/callback, derlemede basket://auth/callback.
 * Sorgu parametresi eklenmez: Supabase'in izinli adres eşleşmesi ?… içeren adresi reddedip Site URL'ye düşüyor.
 * Sıfırlama mı doğrulama mı olduğunu kod değişiminin döndürdüğü redirectType söyler.
 */
export const authCallbackUrl = () => Linking.createURL('/auth/callback');

function mapError(e: { message?: string; code?: string; status?: number } | null): AuthError | undefined {
  if (!e) return undefined;
  const code = e.code ?? '';
  if (code === 'invalid_credentials') return 'invalidCredentials';
  if (code === 'email_not_confirmed') return 'emailNotConfirmed';
  if (code === 'user_already_exists' || code === 'email_exists') return 'emailInUse';
  if (code.startsWith('over_') || e.status === 429) return 'rateLimited';
  return 'network';
}

export async function signInWithProvider(provider: 'apple' | 'google'): Promise<{ error?: AuthError; isNewUser?: boolean }> {
  if (!supabase) return mock.signInWithProvider(provider);
  // TODO: Apple (expo-apple-authentication) ve Google (Credential Manager) native giriş development build ister.
  return { error: 'unavailable' };
}

export async function signUpWithEmail(email: string, password: string): Promise<{ error?: AuthError }> {
  if (!supabase) return mock.signUpWithEmail(email, password);
  const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: authCallbackUrl() } });
  if (error) return { error: mapError(error) };
  // E-posta numaralandırmasını önlemek için Supabase, kayıtlı adreste hata değil kimliksiz kullanıcı döner.
  if (data.user && data.user.identities?.length === 0) return { error: 'emailInUse' };
  return {};
}

export async function signInWithEmail(email: string, password: string): Promise<{ error?: AuthError }> {
  if (!supabase) {
    const r = await mock.signInWithEmail(email, password);
    return { error: r.error };
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return { error: mapError(error) };
}

/** Gönderim sonucu. Hesap var mı yok mu belli etmemek için yalnızca sıklık sınırı ayrı bildirilir. */
export type SendResult = { error?: 'rateLimited' };
const sendResult = (error: { code?: string; status?: number } | null): SendResult =>
  error && mapError(error) === 'rateLimited' ? { error: 'rateLimited' } : {};

export async function sendPasswordReset(email: string): Promise<SendResult> {
  if (!supabase) return mock.sendPasswordReset(email).then(() => ({}));
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: authCallbackUrl() });
  return sendResult(error);
}

export async function updatePassword(password: string): Promise<{ error?: AuthError }> {
  if (!supabase) return {};
  const { error } = await supabase.auth.updateUser({ password });
  return { error: mapError(error) };
}

export async function resendVerification(email: string): Promise<SendResult> {
  if (!supabase) return mock.resendVerification(email).then(() => ({}));
  const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: authCallbackUrl() } });
  return sendResult(error);
}

export async function checkUsername(username: string): Promise<{ available: boolean; suggestions: string[] }> {
  if (!supabase) return mock.checkUsername(username);
  const { data, error } = await supabase.rpc('check_username', { candidate: username });
  if (error || !data?.[0]) return { available: false, suggestions: [] };
  return data[0];
}

/** Doğrulama/sıfırlama linkindeki ?code= ile oturum açar. */
/** Linkteki kodu oturuma çevirir. recovery: şifre sıfırlama linkiydi (yeni şifre ekranına gidilir). */
export async function exchangeCode(code: string): Promise<{ error?: AuthError; recovery?: boolean }> {
  if (!supabase) return {};
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  // redirectType çalışma zamanında dönüyor ama tip tanımında yok (auth-js GoTrueClient #_exchangeCodeForSession).
  const redirectType = (data as { redirectType?: string | null }).redirectType;
  return { error: mapError(error), recovery: redirectType === 'recovery' };
}

/** Şehir adı → plaka kodu (cities.id). */
export const cityId = (name: string) => (CITIES as readonly string[]).indexOf(name) + 1;
export const cityName = (id: number) => CITIES[id - 1];
