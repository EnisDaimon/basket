import { z } from 'zod';

/**
 * TODO(karar): Şifre kuralı dokümanlarda tanımlı değil. Şimdilik en az 8 karakter.
 * TODO(karar): Kullanıcı adı kuralı tanımlı değil. Şimdilik 3–20 karakter, a-z 0-9 . _
 */
export const PASSWORD_MIN = 8;
export const USERNAME_PATTERN = /^[a-z0-9._]{3,20}$/;

export const emailSchema = z.email({ error: 'auth.emailInvalid' });
export const passwordSchema = z.string().min(PASSWORD_MIN, { error: 'auth.passwordTooShort' });

export const signUpSchema = z.object({ email: emailSchema, password: passwordSchema });
export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, { error: 'profileSetup.required' }) });
export const resetSchema = z.object({ email: emailSchema });

export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignInValues = z.infer<typeof signInSchema>;
export type ResetValues = z.infer<typeof resetSchema>;

/** Tam yıl olarak yaş. */
export function ageOn(birth: Date, today = new Date()) {
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export const MIN_AGE = 13;
