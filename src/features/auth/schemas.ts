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
/** E-postadaki tek kullanımlık kod. Supabase ayarına göre 6–10 hane (varsayılan 6). */
export const otpSchema = z.string().regex(/^\d{6,10}$/, { error: 'auth.codeInvalid' });
export const resetCodeSchema = z.object({ code: otpSchema, password: passwordSchema });
export const verifyCodeSchema = z.object({ code: otpSchema });

export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignInValues = z.infer<typeof signInSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
export type ResetCodeValues = z.infer<typeof resetCodeSchema>;
export type VerifyCodeValues = z.infer<typeof verifyCodeSchema>;

/** Tam yıl olarak yaş. */
export function ageOn(birth: Date, today = new Date()) {
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export const MIN_AGE = 13;
