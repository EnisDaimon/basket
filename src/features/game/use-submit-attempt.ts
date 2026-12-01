import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useSession } from '@/features/auth/session-store';
import { useCustomChallenges } from '@/features/custom/custom-store';
import { useDuels } from '@/features/duels/duel-store';
import { useFriends } from '@/features/friends/friend-store';
import { identifyPurchaser } from '@/features/premium/purchases';
import { isSupabaseConfigured } from '@/lib/supabase';

import type { Attempt, SaveState } from './attempt-store';
import { appVersion, flushPendingAttempts, submitAttempt, type AttemptStatus } from './game-service';
import { usePlayer } from './player-store';

export type SaveResult = SaveState | 'failed';

/** B12 sıra kartı: şehir tablosunda yükseldiysen ya da ilk kez girdiysen. */
export type RankUp = { city: string; rank: number; up?: number };

const FROM_STATUS: Record<AttemptStatus, SaveResult> = {
  valid: 'saved',
  under_review: 'underReview',
  rejected: 'failed',
  // Oturumun süresi dolduysa sunucu denemeyi antrenman olarak kaydeder (docs/02 §7).
  practice: 'training',
};

/**
 * B12: biten denemeyi sunucuya gönderir ve kaydetme durumunu verir. forced: geliştirme için durumu zorla.
 * Bağlantı yoksa deneme kuyruğa girer ("Bağlantı gelince kaydedilecek"), useGameSync gönderir.
 */
export function useSubmitAttempt(a: Attempt, forced?: SaveState) {
  const userId = useSession((s) => s.userId);
  const [save, setSave] = useState<SaveResult>(forced ?? (a.training ? 'training' : 'saving'));
  // Sahte modda her deneme "rekor" görünür (tasarım akışı); gerçekte sunucu söyler.
  const [personalBest, setPersonalBest] = useState(!isSupabaseConfigured);
  const [rankUp, setRankUp] = useState<RankUp>();
  const sent = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (forced) return;
    if (!isSupabaseConfigured || !userId) {
      if (a.training) return;
      const id = setTimeout(() => setSave('saved'), 1200);
      return () => clearTimeout(id);
    }
    if (sent.current === a.id) return;
    sent.current = a.id;
    void (async () => {
      const res = await submitAttempt(userId, {
        id: a.id,
        challenge_id: a.playableId,
        session_id: a.sessionId,
        // Oturumu olmayan deneme (antrenman ya da oyun sırasında süresi dolan oturum) tablolara girmez.
        practice: a.training || !a.sessionId,
        score: a.score,
        shots: a.events,
        started_at: a.startedAt,
        completed_at: a.completedAt,
        app_version: appVersion,
      });
      if (res.queued) {
        setSave(a.training ? 'training' : 'pendingConnection');
        return;
      }
      if (!res.result) {
        setSave('failed');
        return;
      }
      setSave(a.training || !a.sessionId ? 'training' : FROM_STATUS[res.result.status]);
      setPersonalBest(res.result.personal_best);
      const { city, city_rank_before: before, city_rank_after: after } = res.result;
      if (city && after != null && (before == null || after < before)) setRankUp({ city, rank: after, up: before != null ? before - after : undefined });
      void usePlayer.getState().refresh(userId);
    })();
  }, [a, forced, userId]);

  return { save, personalBest, rankUp };
}

/** Uygulama açılınca ve öne gelince bekleyen denemeleri gönderir, oyuncu verisini tazeler. Kök layout'ta bir kez. */
export function useGameSync() {
  const userId = useSession((s) => (s.status === 'signedIn' ? s.userId : undefined));

  useEffect(() => {
    if (!isSupabaseConfigured || !userId) {
      // Çıkışta önceki kullanıcının verisi ekranda kalmasın.
      usePlayer.getState().clear();
      if (isSupabaseConfigured) {
        useFriends.getState().clear();
        useDuels.getState().clear();
        useCustomChallenges.getState().clear();
      }
      return;
    }
    const sync = async () => {
      void identifyPurchaser(userId).catch(() => undefined);
      await flushPendingAttempts(userId);
      // Düello rozeti ve ana ekrandaki davet için; özel challenge tanımları düellolarla birlikte gelir.
      await Promise.all([usePlayer.getState().refresh(userId), useDuels.getState().refresh()]);
    };
    void sync();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void sync();
    });
    return () => sub.remove();
  }, [userId]);
}
