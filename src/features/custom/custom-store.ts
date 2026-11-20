import { create } from 'zustand';

import { findPlayable, type Playable } from '@/data/catalog';

// Özel challenge'lar (Premium). Oluşturan kullanıcının profilinde saklanır (docs/07 §5.5).
// TODO(supabase): challenges tablosu, kaynak = OZEL.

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

type State = { items: Playable[]; add: (p: Playable) => void };

export const useCustomChallenges = create<State>((set) => ({
  items: SEED,
  add: (p) => set((s) => ({ items: [p, ...s.items] })),
}));

/** Hazır katalog + özel challenge'lar. */
export function findAnyPlayable(id: string): Playable | undefined {
  return findPlayable(id) ?? useCustomChallenges.getState().items.find((p) => p.id === id);
}

export function isCustom(id: string) {
  return id.startsWith('ozel-');
}
