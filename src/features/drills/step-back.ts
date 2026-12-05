import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';

import { useSession } from '@/features/auth/session-store';

// İdman › Bir adım geri: turnikeden başlanır, her basketten sonra bir adım geri gidilir (9 adım, üçlük çizgisi),
// sonra her basketten sonra bir adım öne gelinir ve turnikeye dönülür. Iskada aynı yerden tekrar denenir.
// Puan: toplam süre ve şut sayısı; kişisel rekor yalnızca bu cihazda tutulur, sıralamaya girmez.

/** Turnikeden üçlük çizgisine adım sayısı (bir adım ≈ 75 cm, 9 adım ≈ 6,75 m). */
export const STEP_BACK_STEPS = 9;
/** Bitirmek için gereken basket: turnike + 9 geri + 9 öne. */
export const STEP_BACK_BASKETS = 1 + STEP_BACK_STEPS * 2;

/** i. basketten önceki konum: 0 = turnike, 9 = üçlük çizgisi. */
export function stepPosition(made: number) {
  return made <= STEP_BACK_STEPS ? made : STEP_BACK_STEPS * 2 - made;
}

export type StepBackPhase = 'countdown' | 'playing' | 'paused' | 'finished';
export type StepBackShot = { made: boolean; id: number } | null;
export type StepBackRun = { timeMs: number; shots: number; at: string };

// MOCK: gerçek basket/ıska olayları görüntü işleme motorundan gelecek (docs/06). Burada zamanlayıcıyla taklit edilir;
// yakında isabet yüksek, uzakta düşük.
const COUNTDOWN = 5;
const SHOT_EVERY_MS = 1600;
const makeChance = (pos: number) => 0.85 - pos * 0.05;

export function useStepBackGame() {
  const [phase, setPhase] = useState<StepBackPhase>('countdown');
  const [countdown, setCountdown] = useState(COUNTDOWN);
  const [made, setMade] = useState(0);
  const [shots, setShots] = useState(0);
  const [lastShot, setLastShot] = useState<StepBackShot>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  // Oynanan süre: duraklatmada durur.
  const clock = useRef({ startedAt: 0, banked: 0 });

  useEffect(() => {
    if (phase !== 'countdown') return;
    const id = setTimeout(() => {
      if (countdown <= 1) {
        clock.current.startedAt = Date.now();
        setPhase('playing');
      }
      setCountdown((c) => Math.max(c - 1, 0));
    }, 1000);
    return () => clearTimeout(id);
  }, [phase, countdown]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setInterval(() => setElapsedMs(clock.current.banked + Date.now() - clock.current.startedAt), 200);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setTimeout(() => {
      const hit = Math.random() < makeChance(stepPosition(made));
      setShots((s) => s + 1);
      setLastShot({ made: hit, id: shots + 1 });
      if (!hit) return;
      const next = made + 1;
      setMade(next);
      if (next >= STEP_BACK_BASKETS) {
        const total = clock.current.banked + Date.now() - clock.current.startedAt;
        clock.current.banked = total;
        setElapsedMs(total);
        setPhase('finished');
      }
    }, SHOT_EVERY_MS);
    return () => clearTimeout(id);
  }, [phase, made, shots]);

  const position = stepPosition(Math.min(made, STEP_BACK_BASKETS - 1));
  return {
    phase,
    countdown,
    made,
    shots,
    lastShot,
    elapsedMs,
    /** 0 = turnike … 9 = üçlük çizgisi. */
    position,
    /** Geri giderken 'back', dönüşte 'forward'. */
    direction: made < STEP_BACK_STEPS ? ('back' as const) : ('forward' as const),
    pause: () =>
      setPhase((p) => {
        if (p !== 'playing') return p;
        clock.current.banked += Date.now() - clock.current.startedAt;
        return 'paused';
      }),
    resume: () =>
      setPhase((p) => {
        if (p !== 'paused') return p;
        clock.current.startedAt = Date.now();
        return 'playing';
      }),
  };
}

/** Rekor: en kısa süre; eşitlikte en az şut. */
export function isBetter(a: StepBackRun, b?: StepBackRun) {
  return !b || a.timeMs < b.timeMs || (a.timeMs === b.timeMs && a.shots < b.shots);
}

const keyFor = (userId?: string) => `drill:step-back:${userId ?? 'guest'}`;

function readBest(userId?: string): StepBackRun | undefined {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as StepBackRun) : undefined;
  } catch {
    return undefined;
  }
}

type RecordState = {
  /** Son biten oyun ve rekor kırıldı mı (sonuç ekranı okur). */
  last?: StepBackRun & { record: boolean; previous?: StepBackRun };
  finish: (run: StepBackRun) => void;
};

export const useStepBackRecords = create<RecordState>((set) => ({
  last: undefined,
  finish: (run) => {
    const userId = useSession.getState().userId;
    const previous = readBest(userId);
    const record = isBetter(run, previous);
    if (record) {
      try {
        localStorage.setItem(keyFor(userId), JSON.stringify(run));
      } catch {
        // Yazılamazsa rekor yalnızca bu oturumda görünür.
      }
    }
    set({ last: { ...run, record, previous } });
  },
}));

/** Bu kullanıcının bu cihazdaki rekoru. */
export function useStepBackBest() {
  const userId = useSession((s) => s.userId);
  const last = useStepBackRecords((s) => s.last);
  // `last` değişince (yeni oyun bitti) yeniden okunur.
  void last;
  return readBest(userId);
}

/** 83 400 ms → "1:23" */
export function formatDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
