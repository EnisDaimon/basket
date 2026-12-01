import { create } from 'zustand';

import type { ZoneCode } from '@/data/zones';

import type { GameSession, ShotEvent } from './game-service';

/** B12 Sonuç ekranının kaydetme durumları (docs/03 B-4). */
export type SaveState = 'saving' | 'saved' | 'pendingConnection' | 'underReview' | 'training';

export type ZoneTally = { zone: ZoneCode; made: number; attempts: number };

export type Attempt = {
  /** İstemcide üretilir; yeniden gönderimde aynı kalır. */
  id: string;
  playableId: string;
  score: number;
  max?: number;
  made: number;
  shots: number;
  invalid: number;
  zones: ZoneTally[];
  training: boolean;
  events: ShotEvent[];
  startedAt: string;
  completedAt: string;
  /** Tablolara girecek oyunun sunucu oturumu. Yoksa deneme antrenmandır. */
  sessionId?: string;
};

type State = {
  last?: Attempt;
  /** B8'de "Başla"ya basınca alınan oturum; oyun bitince denemeye bağlanır. */
  session?: GameSession;
  setLast: (a: Attempt) => void;
  setSession: (s?: GameSession) => void;
  /** Bu challenge için hâlâ geçerli bir oturum varsa onu verir ve tüketir (bir oturum bir deneme). */
  takeSession: (challengeId: string) => string | undefined;
};

export const useAttempt = create<State>((set, get) => ({
  setLast: (last) => set({ last }),
  setSession: (session) => set({ session }),
  takeSession: (challengeId) => {
    const s = get().session;
    set({ session: undefined });
    if (!s || s.challengeId !== challengeId || new Date(s.expiresAt).getTime() < Date.now()) return undefined;
    return s.sessionId;
  },
}));
