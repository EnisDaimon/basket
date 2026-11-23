import { router, type Href } from 'expo-router';
import { create } from 'zustand';

import { isSupabaseConfigured } from '@/lib/supabase';

import { purchasePlan, restorePurchasesFromStore } from './purchases';

// Abonelik durumu. Gerçek modda profiles.is_premium'dan (session-store yazar); satın alma RevenueCat ile (purchases.ts).

export type Plan = 'yearly' | 'monthly';
export type PremiumReason = 'league' | 'custom' | 'settings';

type State = {
  isPremium: boolean;
  purchase: (plan: Plan) => Promise<void>;
  restore: () => Promise<boolean>;
  setPremium: (v: boolean) => void;
};

export const usePremium = create<State>((set) => ({
  isPremium: false,
  // Hata: Error('cancelled' | 'unavailable' | 'noProduct' | 'failed').
  purchase: async (plan) => {
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 600));
      set({ isPremium: true });
      return;
    }
    const r = await purchasePlan(plan);
    if (!r.ok) throw new Error(r.reason);
    await waitForServerPremium();
  },
  restore: async () => {
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 600));
      return false;
    }
    const ok = await restorePurchasesFromStore();
    if (ok) await waitForServerPremium();
    return ok;
  },
  setPremium: (isPremium) => set({ isPremium }),
}));

/** Premium özelliği: aboneyse hedefe gider, değilse F1 açılır; satın alınca hedefe devam edilir (docs/03 F-1). */
export function requirePremium(reason: PremiumReason, next: Href & string) {
  if (usePremium.getState().isPremium) router.push(next);
  else router.push({ pathname: '/premium', params: { reason, next } });
}

/** Mağaza onayından sonra webhook profili günceller; birkaç saniye sunucuyu yokla (oturumu tazeleyerek). */
async function waitForServerPremium() {
  const { useSession } = await import('@/features/auth/session-store');
  for (let i = 0; i < 8 && !usePremium.getState().isPremium; i++) {
    await new Promise((r) => setTimeout(r, 1500));
    await useSession.getState().refresh();
  }
}
