import { create } from 'zustand';

import type { ZoneCode } from '@/data/zones';

/** B12 Sonuç ekranının kaydetme durumları (docs/03 B-4). */
export type SaveState = 'saving' | 'saved' | 'pendingConnection' | 'underReview' | 'training';

export type ZoneTally = { zone: ZoneCode; made: number; attempts: number };

export type Attempt = {
  playableId: string;
  score: number;
  max?: number;
  made: number;
  shots: number;
  invalid: number;
  zones: ZoneTally[];
  training: boolean;
};

type State = { last?: Attempt; setLast: (a: Attempt) => void };

export const useAttempt = create<State>((set) => ({ setLast: (last) => set({ last }) }));
