import { create } from 'zustand';

import { findPlayable, type Playable } from '@/data/catalog';
import { createCustomChallenge, fetchCustomChallenges, type DuelError } from '@/features/duels/duel-service';
import { isSupabaseConfigured } from '@/lib/supabase';

// Özel challenge'lar (Premium). Oluşturan kullanıcının profilinde saklanır (docs/07 §5.5).
// Gerçek modda sunucudan: kendi oluşturdukların (items) ve davet edildiğin düellolardakiler (others).

const SEED: Playable[] = [
  {
    id: 'ozel-ucgen-ucluk',
    type: 'CHALLENGE',
    name: 'Üçgen Üçlük',
    description: 'Sol kanat, tepe ve sağ kanat üçlük.',
    difficulty: 'ORTA',
    steps: [
      { zone: 'SOL_KANAT_3', shots: 5 },
      { zone: 'TEPE_3', shots: 5 },
      { zone: 'SAG_KANAT_3', shots: 5 },
    ],
  },
  {
    id: 'ozel-sabah-isinmasi',
    type: 'ZAMANA_KARSI',
    name: 'Sabah Isınması',
    description: '90 saniye, 3 bölge.',
    difficulty: 'KOLAY',
    durationSec: 90,
    allowedZones: ['SERBEST', 'TEPE_2', 'SOL_KANAT_2'],
  },
];

type State = {
  items: Playable[];
  others: Playable[];
  refresh: () => Promise<void>;
  /** Yeni özel challenge. Gerçek modda sunucu id'si döner (premium ve §5.5 sınırları sunucuda). */
  add: (p: Playable) => Promise<{ id?: string; error?: DuelError }>;
  clear: () => void;
};

export const useCustomChallenges = create<State>((set, get) => ({
  items: isSupabaseConfigured ? [] : SEED,
  others: [],
  refresh: async () => {
    if (!isSupabaseConfigured) return;
    const res = await fetchCustomChallenges();
    if (res) set({ items: res.mine, others: res.others });
  },
  add: async (p) => {
    if (!isSupabaseConfigured) {
      set((s) => ({ items: [p, ...s.items] }));
      return { id: p.id };
    }
    const res = await createCustomChallenge(p);
    if (res.id) await get().refresh();
    return res;
  },
  clear: () => set({ items: [], others: [] }),
}));

/** Hazır katalog + özel challenge'lar (kendi ve düellolardaki). */
export function findAnyPlayable(id: string): Playable | undefined {
  const s = useCustomChallenges.getState();
  return findPlayable(id) ?? s.items.find((p) => p.id === id) ?? s.others.find((p) => p.id === id);
}

/** Özel challenge kimliği: sunucuda "c-…", sahte modda "ozel-…". Skorları tablolara girmez. */
export function isCustom(id: string) {
  return id.startsWith('c-') || id.startsWith('ozel-');
}
