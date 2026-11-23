import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';
import Constants from 'expo-constants';

import type { ZoneCode } from '@/data/zones';
import { supabase } from '@/lib/supabase';

// Deneme oturumu ve gönderimi (docs/02 §5, §7). Skorlar yalnızca Edge Function'lar üzerinden yazılır.

/** Şut olayı. Gerçekte BasketVision'dan gelecek; şimdilik sahte oyun motoru üretir. */
export type ShotEvent = { t: number; zone: ZoneCode | null; made: boolean; valid: boolean };

export type GameSession = { challengeId: string; sessionId: string; expiresAt: string };

export type AttemptPayload = {
  id: string;
  challenge_id: string;
  session_id?: string;
  practice?: boolean;
  score: number;
  shots: ShotEvent[];
  started_at: string;
  completed_at: string;
  app_version?: string;
  model_version?: string;
};

export type AttemptStatus = 'valid' | 'under_review' | 'rejected' | 'practice';

export type SubmitResult = {
  id: string;
  status: AttemptStatus;
  score: number;
  max_score: number | null;
  personal_best: boolean;
  previous_best: number | null;
  /** Bu sezon şehir tablosundaki (bölüm toplamı) sıran, denemeden önce ve sonra (C). */
  city?: string | null;
  city_rank_before?: number | null;
  city_rank_after?: number | null;
};

type CallError = 'offline' | 'rateLimited' | 'rejected';

async function call<T>(fn: 'start-attempt' | 'submit-attempt', body: object): Promise<{ data?: T; error?: CallError; status?: number }> {
  if (!supabase) return { error: 'offline' };
  const { data, error } = await supabase.functions.invoke<T>(fn, { body });
  if (!error) return { data: data ?? undefined };
  if (error instanceof FunctionsFetchError) return { error: 'offline' };
  if (error instanceof FunctionsHttpError) {
    const status = (error.context as Response | undefined)?.status;
    if (status === 429) return { error: 'rateLimited', status };
    // 5xx ve ağ geçidi hataları geçicidir: kuyrukta kalıp yeniden denenir.
    if (!status || status >= 500) return { error: 'offline', status };
    return { error: 'rejected', status };
  }
  return { error: 'offline' };
}

/** Oyun başlarken sunucudan oturum alır. Bağlantı yoksa çağıran antrenmana yönlendirir (docs/02 §7). */
export async function startAttempt(challengeId: string): Promise<{ session?: GameSession; error?: CallError }> {
  const res = await call<{ session_id: string; expires_at: string }>('start-attempt', { challenge_id: challengeId });
  if (!res.data) return { error: res.error };
  return { session: { challengeId, sessionId: res.data.session_id, expiresAt: res.data.expires_at } };
}

export const appVersion = Constants.expoConfig?.version;

// ---------------------------------------------------------------- bekleyen gönderimler
// Oyun sırasında bağlantı koparsa deneme cihazda bekler, bağlantı gelince gönderilir. Aynı id ile tekrar
// gönderim sunucuda ilk sonucu döndürür, bu yüzden yeniden denemek güvenli.

const QUEUE_KEY = 'basket.pendingAttempts';
type Pending = { userId: string; payload: AttemptPayload };

function readQueue(): Pending[] {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(QUEUE_KEY) ?? '[]') as Pending[];
  } catch {
    return [];
  }
}

function writeQueue(q: Pending[]) {
  try {
    globalThis.localStorage?.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch {
    // Depolama yoksa deneme yalnızca bu oturumda kaybolur; oyun akışı bozulmaz.
  }
}

/** Denemeyi gönderir; geçici bir hata olursa kuyruğa alır ve 'queued' döner. */
export async function submitAttempt(userId: string, payload: AttemptPayload): Promise<{ result?: SubmitResult; queued?: boolean; error?: CallError }> {
  const res = await call<SubmitResult>('submit-attempt', payload);
  if (res.data) return { result: res.data };
  if (res.error === 'offline') {
    writeQueue([...readQueue().filter((p) => p.payload.id !== payload.id), { userId, payload }]);
    return { queued: true };
  }
  return { error: res.error };
}

let flushing = false;

/** Kuyruktaki denemeleri sırayla gönderir. Kalıcı reddedilenler kuyruktan çıkar. Gönderilen sayısını döner. */
export async function flushPendingAttempts(userId: string): Promise<number> {
  if (!supabase || flushing) return 0;
  flushing = true;
  let sent = 0;
  try {
    for (const item of readQueue()) {
      if (item.userId !== userId) continue;
      const res = await call<SubmitResult>('submit-attempt', item.payload);
      if (res.error === 'offline') break;
      writeQueue(readQueue().filter((p) => p.payload.id !== item.payload.id));
      if (res.data) sent += 1;
    }
  } finally {
    flushing = false;
  }
  return sent;
}

export const pendingCount = (userId: string) => readQueue().filter((p) => p.userId === userId).length;
