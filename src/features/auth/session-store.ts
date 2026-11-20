import { create } from 'zustand';

/**
 * signedOut     → karşılama ve giriş ekranları (A)
 * needsProfile  → giriş yapıldı, profil henüz oluşturulmadı (A8)
 * signedIn      → uygulama (sekmeler)
 */
export type SessionStatus = 'signedOut' | 'needsProfile' | 'signedIn';

export type Profile = {
  username: string;
  birthDate: string; // ISO yyyy-mm-dd
  city: string;
  photoUri?: string;
};

type SessionState = {
  status: SessionStatus;
  onboardingSeen: boolean;
  email?: string;
  profile?: Profile;
  /** 13 yaş altı denemesinden sonra aynı cihazda 24 saat kayıt engeli (docs/08 §5). */
  ageBlockedUntil?: number;
  markOnboardingSeen: () => void;
  signedInNeedsProfile: (email?: string) => void;
  completeProfile: (profile: Profile) => void;
  blockForAge: () => void;
  signOut: () => void;
};

// TODO(supabase): oturum Supabase Auth'tan gelecek; bayraklar cihazda kalıcı saklanacak.
export const useSession = create<SessionState>((set) => ({
  status: 'signedOut',
  onboardingSeen: false,
  markOnboardingSeen: () => set({ onboardingSeen: true }),
  signedInNeedsProfile: (email) => set({ status: 'needsProfile', email }),
  completeProfile: (profile) => set({ status: 'signedIn', profile }),
  blockForAge: () => set({ status: 'signedOut', ageBlockedUntil: Date.now() + 24 * 60 * 60 * 1000 }),
  signOut: () => set({ status: 'signedOut', profile: undefined, email: undefined }),
}));

export function isAgeBlocked(until?: number) {
  return until != null && until > Date.now();
}
