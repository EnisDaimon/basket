import * as AppleAuthentication from 'expo-apple-authentication';
import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

import { CITIES } from '@/data/cities';
import { supabase } from '@/lib/supabase';

import * as mock from './mock-auth-service';

// Supabase Auth (docs/02 §3.5). .env yoksa aynı imzalı sahte servise düşer.

export type AuthError = mock.AuthError | 'emailNotConfirmed' | 'unavailable' | 'rateLimited' | 'cancelled' | 'codeInvalid' | 'samePassword' | 'weakPassword';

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
  if (code === 'otp_expired' || code === 'otp_disabled' || code === 'validation_failed') return 'codeInvalid';
  if (code === 'same_password') return 'samePassword';
  if (code === 'weak_password') return 'weakPassword';
  return 'network';
}

/**
 * Native Apple / Google girişi → Supabase signInWithIdToken (docs/02 §3.5). Development build ister; Expo Go'da
 * ve yapılandırma eksikken 'unavailable'. Profil yoksa oturum durumu 'needsProfile' olur (A8).
 */
export async function signInWithProvider(provider: 'apple' | 'google'): Promise<{ error?: AuthError; isNewUser?: boolean }> {
  if (!supabase) return mock.signInWithProvider(provider);
  try {
    return provider === 'apple' ? await signInWithApple() : await signInWithGoogle();
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === 'ERR_REQUEST_CANCELED' || code === 'SIGN_IN_CANCELLED' || code === '-5') return { error: 'cancelled' };
    return { error: 'unavailable' };
  }
}

async function signInWithApple(): Promise<{ error?: AuthError }> {
  if (Platform.OS !== 'ios' || !(await AppleAuthentication.isAvailableAsync())) return { error: 'unavailable' };
  // Ham nonce Supabase'e, SHA-256 özeti Apple'a gider; jeton başka bir girişte yeniden kullanılamaz.
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
    nonce: hashedNonce,
  });
  if (!credential.identityToken) return { error: 'unavailable' };
  const { error } = await supabase!.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce: rawNonce });
  if (error) return { error: mapError(error) };
  // Apple adı yalnızca ilk girişte verir; profil kurulumunda görünen ad önerisi olarak saklanır.
  const name = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ');
  if (name) await supabase!.auth.updateUser({ data: { full_name: name } });
  return {};
}

async function signInWithGoogle(): Promise<{ error?: AuthError }> {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  // Ücretsiz geliştirme derlemesi (app.basket.dev) Google'da ayrı iOS istemcisiyle kayıtlı.
  const iosClientId =
    Application.applicationId === 'app.basket.dev'
      ? process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID_DEV
      : process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (!webClientId || (Platform.OS === 'ios' && !iosClientId)) return { error: 'unavailable' };
  // Kütüphane native modül ister; yalnızca kullanılınca yüklenir (Expo Go'da açılışı bozmasın).
  const { GoogleSignin, isSuccessResponse } = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId, iosClientId });
  if (Platform.OS === 'android') await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return { error: 'cancelled' };
  const token = response.data.idToken;
  if (!token) return { error: 'unavailable' };
  const { error } = await supabase!.auth.signInWithIdToken({ provider: 'google', token });
  return error ? { error: mapError(error) } : {};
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

/** Şifre sıfırlama e-postası: içinde 6 haneli kod var (Supabase "Reset Password" şablonu, supabase/templates/recovery.html). */
export async function sendPasswordReset(email: string): Promise<SendResult> {
  if (!supabase) return mock.sendPasswordReset(email).then(() => ({}));
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: authCallbackUrl() });
  return sendResult(error);
}

/**
 * E-postadaki kodla doğrula: 'signup' kayıt doğrulaması (A7), 'recovery' şifre sıfırlama (A6).
 * Link yerine kod: Gmail'in link tarayıcısı tek kullanımlık linki önceden açıp tüketemez, e-posta başka cihazda da açılabilir.
 * Başarılıysa oturum açılır.
 */
export async function verifyEmailCode(email: string, code: string, type: 'signup' | 'recovery'): Promise<{ error?: AuthError }> {
  if (!supabase) return {};
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type });
  if (!error) return {};
  // Yanlış/eski kod 403 döner; kodu ayrıca belirtilmeyebilir.
  return { error: error.status === 403 ? 'codeInvalid' : mapError(error) };
}

/** Kodla oturum açıp hemen yeni şifreyi kaydeder (A6 devamı). Kod hatalıysa şifre değişmez. */
export async function resetPasswordWithCode(email: string, code: string, password: string): Promise<{ error?: AuthError; stage?: 'code' | 'password' }> {
  if (!supabase) return {};
  const verified = await verifyEmailCode(email, code, 'recovery');
  if (verified.error) return { error: verified.error, stage: 'code' };
  const updated = await updatePassword(password);
  return updated.error ? { error: updated.error, stage: 'password' } : {};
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
