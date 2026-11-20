import { router, type Href } from 'expo-router';
import { create } from 'zustand';

// MOCK abonelik. TODO(supabase): RevenueCat/StoreKit + profiles.premium_until (docs/02).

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
  purchase: async () => {
    await new Promise((r) => setTimeout(r, 600));
    set({ isPremium: true });
  },
  restore: async () => {
    await new Promise((r) => setTimeout(r, 600));
    return false;
  },
  setPremium: (isPremium) => set({ isPremium }),
}));

/** Premium özelliği: aboneyse hedefe gider, değilse F1 açılır; satın alınca hedefe devam edilir (docs/03 F-1). */
export function requirePremium(reason: PremiumReason, next: Href & string) {
  if (usePremium.getState().isPremium) router.push(next);
  else router.push({ pathname: '/premium', params: { reason, next } });
}
