import { create } from 'zustand';

import { supabase } from '@/lib/supabase';

import type { AttemptStatus } from './game-service';

// Oyuncunun kendi skor verisi (docs/02 §5 doğrudan okumalar, RLS: yalnızca kendi satırları).
// Çevrimdışı açılışta son bilinen veri gösterilir (docs/02 §7).

export type ChallengeStat = { attempts: number; best?: number };

export type AttemptRow = {
  id: string;
  challengeId: string;
  score: number;
  maxScore: number | null;
  made: number;
  shotsCount: number;
  invalidCount: number;
  status: AttemptStatus;
  completedAt: string;
};

export type Totals = { challenge: number; time: number; games: number };

type State = {
  userId?: string;
  loaded: boolean;
  stats: Record<string, ChallengeStat>;
  attempts: AttemptRow[];
  totals: Totals;
  refresh: (userId: string) => Promise<void>;
  clear: () => void;
};

const EMPTY: Pick<State, 'stats' | 'attempts' | 'totals'> = { stats: {}, attempts: [], totals: { challenge: 0, time: 0, games: 0 } };
const cacheKey = (userId: string) => `basket.player.${userId}`;

function readCache(userId: string) {
  try {
    const raw = globalThis.localStorage?.getItem(cacheKey(userId));
    return raw ? (JSON.parse(raw) as typeof EMPTY) : undefined;
  } catch {
    return undefined;
  }
}

function writeCache(userId: string, data: typeof EMPTY) {
  try {
    globalThis.localStorage?.setItem(cacheKey(userId), JSON.stringify(data));
  } catch {
    // Önbellek yazılamazsa yalnızca çevrimdışı açılışta boş görünür.
  }
}

export const usePlayer = create<State>((set, get) => ({
  loaded: false,
  ...EMPTY,

  refresh: async (userId) => {
    if (!supabase) return;
    if (get().userId !== userId) {
      const cached = readCache(userId);
      set({ userId, loaded: Boolean(cached), ...(cached ?? EMPTY) });
    }
    const [stats, attempts, totals] = await Promise.all([
      supabase.from('my_challenge_stats').select('challenge_id, attempts, best_valid'),
      supabase
        .from('attempts')
        .select('id, challenge_id, score, max_score, made, shots_count, invalid_count, status, completed_at')
        .order('completed_at', { ascending: false })
        .limit(100),
      supabase.from('user_totals').select('mode, total').eq('period', 'all'),
    ]);
    // Biri bile başarısızsa (çevrimdışı) önbellekteki veriyle devam.
    if (stats.error || attempts.error || totals.error) return;

    const next: typeof EMPTY = {
      stats: Object.fromEntries(
        stats.data.map((s) => [s.challenge_id ?? '', { attempts: s.attempts ?? 0, best: s.best_valid ?? undefined }]),
      ),
      attempts: attempts.data.map((a) => ({
        id: a.id,
        challengeId: a.challenge_id,
        score: a.score,
        maxScore: a.max_score,
        made: a.made,
        shotsCount: a.shots_count,
        invalidCount: a.invalid_count,
        status: a.status,
        completedAt: a.completed_at,
      })),
      totals: {
        challenge: totals.data.find((t) => t.mode === 'CHALLENGE')?.total ?? 0,
        time: totals.data.find((t) => t.mode === 'ZAMANA_KARSI')?.total ?? 0,
        games: stats.data.reduce((n, s) => n + (s.attempts ?? 0), 0),
      },
    };
    writeCache(userId, next);
    set({ userId, loaded: true, ...next });
  },

  clear: () => set({ userId: undefined, loaded: false, ...EMPTY }),
}));
