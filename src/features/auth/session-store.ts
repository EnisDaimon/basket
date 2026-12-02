import { create } from 'zustand';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { usePremium } from '@/features/premium/premium-store';

import { cityId, cityName } from './auth-service';

// Store oluşturulurken okunuyor; o yüzden en üstte olmalı (const TDZ).
const CACHE_KEY = 'basket.profile';
const ONBOARDING_KEY = 'basket.onboardingSeen';
const AGE_BLOCK_KEY = 'basket.ageBlockedUntil';

/**
 * loading       → oturum cihazdan okunuyor (splash açık kalır)
 * signedOut     → karşılama ve giriş ekranları (A)
 * needsProfile  → giriş yapıldı, profil henüz oluşturulmadı (A8)
 * signedIn      → uygulama (sekmeler)
 */
export type SessionStatus = 'loading' | 'signedOut' | 'needsProfile' | 'signedIn';

export type Profile = {
  username: string;
  birthDate: string; // ISO yyyy-mm-dd
  city: string;
  displayName?: string;
  photoUri?: string;
  isPremium?: boolean;
  /** Storage yolu: avatars/<id>/avatar.webp (E). */
  avatarPath?: string;
  visibility?: 'public' | 'private';
  analyticsOptOut?: boolean;
  /** Hesap silme talebi (30 gün içinde geri alınabilir). */
  deletedAt?: string;
};

export type ProfileError = 'usernameTaken' | 'underAge' | 'network' | 'server';

type SessionState = {
  status: SessionStatus;
  onboardingSeen: boolean;
  userId?: string;
  email?: string;
  profile?: Profile;
  /** 13 yaş altı denemesinden sonra aynı cihazda 24 saat kayıt engeli (docs/08 §5). */
  ageBlockedUntil?: number;
  markOnboardingSeen: () => void;
  /** Yalnızca geliştirme: karşılama sayfalarını yeniden göstermek için. */
  resetOnboarding: () => void;
  /** Yalnızca geliştirme: 24 saatlik yaş engelini kaldırır. */
  clearAgeBlock: () => void;
  /** Oturumu ve profili yeniden okur; yeni durumu döner. */
  refresh: () => Promise<SessionStatus>;
  completeProfile: (profile: Profile) => Promise<{ error?: ProfileError }>;
  blockForAge: () => Promise<void>;
  signOut: () => Promise<void>;
  /** Yalnızca geliştirme: Supabase olmadan uygulamaya gir (ekran görüntüleri, tasarım kontrolü). */
  devSignIn: () => void;
  /** Mock yol: sahte giriş sonrası profil adımı. */
  mockNeedsProfile: (email?: string) => void;
};

// Karşılama ve yaş engeli cihaza bağlı: oturumdan bağımsız, çıkışta silinmez (docs/08 §5: engel aynı cihazda 24 saat).
export const useSession = create<SessionState>((set, get) => ({
  status: isSupabaseConfigured ? 'loading' : 'signedOut',
  onboardingSeen: readDevice(ONBOARDING_KEY) === '1',
  ageBlockedUntil: Number(readDevice(AGE_BLOCK_KEY)) || undefined,
  markOnboardingSeen: () => {
    writeDevice(ONBOARDING_KEY, '1');
    set({ onboardingSeen: true });
  },
  resetOnboarding: () => {
    writeDevice(ONBOARDING_KEY, null);
    set({ onboardingSeen: false });
  },
  clearAgeBlock: () => {
    writeDevice(AGE_BLOCK_KEY, null);
    set({ ageBlockedUntil: undefined });
  },

  refresh: async () => {
    if (!supabase) return get().status;
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) {
      set({ status: 'signedOut', userId: undefined, email: undefined, profile: undefined });
      return 'signedOut';
    }
    const { data: row, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    let profile: Profile | undefined;
    if (error) {
      // Çevrimdışı açılış: son bilinen profille devam (docs/02 §7). Hiç yoksa profil adımına düşer.
      profile = readCachedProfile(user.id);
    } else if (row) {
      profile = {
        username: row.username,
        birthDate: row.birth_date,
        city: cityName(row.city_id),
        displayName: row.display_name ?? undefined,
        isPremium: row.is_premium,
        avatarPath: row.avatar_path ?? undefined,
        visibility: row.visibility,
        analyticsOptOut: row.analytics_opt_out,
        deletedAt: row.deleted_at ?? undefined,
      };
      writeCachedProfile(user.id, profile);
    }
    const status: SessionStatus = profile ? 'signedIn' : 'needsProfile';
    // Premium sunucuda tutulur (yalnızca RevenueCat webhook'u değiştirir); arayüz buradan okur.
    usePremium.getState().setPremium(Boolean(profile?.isPremium));
    set({ status, userId: user.id, email: user.email, profile });
    return status;
  },

  completeProfile: async (profile) => {
    if (!supabase) {
      set({ status: 'signedIn', profile });
      return {};
    }
    const userId = get().userId;
    if (!userId) return { error: 'network' };
    // Fotoğraf, profil satırı oluştuktan sonra ayrı yüklenir (profile-setup → uploadAvatar).
    const { error } = await supabase.from('profiles').insert({
      id: userId,
      username: profile.username,
      birth_date: profile.birthDate,
      city_id: cityId(profile.city),
      display_name: profile.displayName ?? null,
    });
    if (error) {
      if (error.code === '23505') return { error: 'usernameTaken' };
      if (error.message.includes('under_minimum_age')) return { error: 'underAge' };
      // Kodu olmayan hata fetch'in kendisinden gelir (bağlantı yok); kodlu olanlar sunucunun reddi.
      return { error: error.code ? 'server' : 'network' };
    }
    writeCachedProfile(userId, profile);
    set({ status: 'signedIn', profile });
    return {};
  },

  blockForAge: async () => {
    // 13 yaş altı: profil oluşturulmaz, auth kaydı silinir ve oturum kapatılır (docs/08 §5).
    if (supabase) {
      await supabase.rpc('discard_my_signup');
      await supabase.auth.signOut({ scope: 'local' });
    }
    const until = Date.now() + 24 * 60 * 60 * 1000;
    writeDevice(AGE_BLOCK_KEY, String(until));
    set({ status: 'signedOut', profile: undefined, email: undefined, userId: undefined, ageBlockedUntil: until });
  },

  signOut: async () => {
    // Bu cihaza çıkıştan sonra bildirim gitmesin (dinamik import: döngüsel bağımlılık olmasın).
    await (await import('@/features/notifications/push')).unregisterPushToken().catch(() => undefined);
    if (supabase) await supabase.auth.signOut();
    clearCachedProfile();
    set({ status: 'signedOut', profile: undefined, email: undefined, userId: undefined });
  },

  devSignIn: () => set({ status: 'signedIn', profile: { username: 'deniz.atar', birthDate: '2008-04-12', city: 'Ankara' } }),
  mockNeedsProfile: (email) => set({ status: 'needsProfile', email }),
}));

// Oturum değişikliklerini dinle (giriş, çıkış, token yenileme, linkle doğrulama).
if (supabase) {
  void useSession.getState().refresh();
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
      // Supabase, dinleyici içinde başka auth çağrısının beklenmemesini öneriyor; bir sonraki tur.
      setTimeout(() => void useSession.getState().refresh(), 0);
    }
  });
}

/** Cihaz ayarları (expo-sqlite localStorage, eşzamanlı): ilk ekran açılmadan okunabilir. */
function readDevice(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeDevice(key: string, value: string | null) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Yazılamazsa yalnızca bu oturumda geçerli kalır.
  }
}

function readCachedProfile(userId: string): Profile | undefined {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as { userId: string; profile: Profile }) : undefined;
    return parsed?.userId === userId ? parsed.profile : undefined;
  } catch {
    return undefined;
  }
}

function writeCachedProfile(userId: string, profile: Profile) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ userId, profile }));
  } catch {
    // Önbellek yazılamazsa sorun değil.
  }
}

function clearCachedProfile() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // yok say
  }
}

export function isAgeBlocked(until?: number) {
  return until != null && until > Date.now();
}
