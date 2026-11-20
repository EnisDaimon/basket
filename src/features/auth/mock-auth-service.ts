// MOCK: Supabase Auth bağlanana kadar arayüz akışlarını çalıştırmak için.
// Gerçek servis aynı imzalarla yazılıp bu dosyanın yerine geçecek.
// TODO(supabase): e-posta + şifre (doğrulama zorunlu), Apple, Google (docs/02 §3.5).

const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

export type AuthError = 'invalidCredentials' | 'emailInUse' | 'network';

export async function signInWithProvider(_provider: 'apple' | 'google'): Promise<{ isNewUser: boolean }> {
  await wait();
  return { isNewUser: true };
}

export async function signUpWithEmail(_email: string, _password: string): Promise<{ error?: AuthError }> {
  await wait();
  return {};
}

/** Mock kuralı: şifre "hatali" ise giriş başarısız (hata halini denemek için). */
export async function signInWithEmail(_email: string, password: string): Promise<{ error?: AuthError; needsProfile?: boolean }> {
  await wait();
  if (password === 'hatali') return { error: 'invalidCredentials' };
  return { needsProfile: false };
}

export async function sendPasswordReset(_email: string): Promise<void> {
  await wait();
}

export async function resendVerification(_email: string): Promise<void> {
  await wait(400);
}

const TAKEN = new Set(['deniz', 'mert', 'basket', 'admin', 'ece']);

export async function checkUsername(username: string): Promise<{ available: boolean; suggestions: string[] }> {
  await wait(350);
  const u = username.toLocaleLowerCase('tr-TR');
  if (!TAKEN.has(u)) return { available: true, suggestions: [] };
  return { available: false, suggestions: [`${u}.oyun`, `${u}${new Date().getFullYear() % 100}`, `${u}_34`] };
}
