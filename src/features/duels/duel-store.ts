import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { create } from 'zustand';

import { maxScore } from '@/data/catalog';
import { DUELS, type Duel, type Participant } from '@/data/mock-duels';
import { findAnyPlayable, useCustomChallenges } from '@/features/custom/custom-store';
import i18n from '@/i18n';
import { isSupabaseConfigured } from '@/lib/supabase';

import { createDuel, fetchDuelDetail, fetchDuels, respondDuel, type DuelError, type DuelParticipantRow, type DuelRow } from './duel-service';

// Düello durumu. Gerçek modda my_duels / duel_detail; sahte modda Figma örnekleri.

/** "33/45" ya da "27 puan". */
function label(challengeId: string, score: number | null | undefined) {
  if (score == null) return undefined;
  const p = findAnyPlayable(challengeId);
  return p?.type === 'CHALLENGE' ? `${score}/${maxScore(p)}` : i18n.t('profile.scorePoints', { n: score });
}

function timing(endsAt: string, finishedAt: string | null) {
  const now = Date.now();
  if (finishedAt) return { finishedDaysAgo: Math.max(0, Math.floor((now - new Date(finishedAt).getTime()) / 86_400_000)) };
  const ms = Math.max(0, new Date(endsAt).getTime() - now);
  const days = Math.floor(ms / 86_400_000);
  return { daysLeft: days, hoursLeft: days < 2 ? Math.floor((ms % 86_400_000) / 3_600_000) : undefined };
}

function fromRow(d: DuelRow): Duel {
  return {
    id: d.id,
    playableId: d.challengeId,
    from: d.from,
    state: d.state,
    ...timing(d.endsAt, d.finishedAt),
    myRank: d.myRank ?? undefined,
    myBest: label(d.challengeId, d.myBest),
    winner: d.winner ?? i18n.t('duels.deletedUser'),
    participants: [],
    participantCount: d.participants,
    won: d.won,
  };
}

/** Detay satırı → ekran modeli. Silinmiş hesap "Silinmiş kullanıcı". */
function participant(challengeId: string, p: DuelParticipantRow, finished: boolean): Participant {
  const name = p.isMe ? i18n.t('rankings.you', { name: p.name ?? '' }) : (p.name ?? i18n.t('duels.deletedUser'));
  const status: Participant['status'] = p.status === 'sender' ? 'sender' : p.status === 'invited' ? 'waiting' : finished && p.best == null ? 'notPlayed' : 'accepted';
  return { name, handle: p.username ?? undefined, best: label(challengeId, p.best), attempts: p.attempts, status, me: p.isMe };
}

type State = {
  duels: Duel[];
  loaded: boolean;
  refresh: () => Promise<void>;
  /** D3/D4 için katılımcılarla birlikte. */
  loadDetail: (id: string) => Promise<Duel | undefined>;
  accept: (id: string) => Promise<DuelError | undefined>;
  decline: (id: string) => Promise<DuelError | undefined>;
  /** Gerçek modda alıcılar kullanıcı adıyla. Yeni düellonun id'si döner. */
  create: (playableId: string, friends: string[]) => Promise<{ id?: string; error?: DuelError }>;
  clear: () => void;
};

export const useDuels = create<State>((set, get) => ({
  duels: isSupabaseConfigured ? [] : DUELS,
  loaded: !isSupabaseConfigured,

  refresh: async () => {
    if (!isSupabaseConfigured) return;
    // Düellolardaki özel challenge tanımları önce gelsin (ad ve maks. skor için).
    await useCustomChallenges.getState().refresh();
    const rows = await fetchDuels();
    if (rows) set({ duels: rows.map(fromRow), loaded: true });
  },

  loadDetail: async (id) => {
    if (!isSupabaseConfigured) return get().duels.find((d) => d.id === id);
    const d = await fetchDuelDetail(id);
    if (!d) return undefined;
    if (!findAnyPlayable(d.challengeId)) await useCustomChallenges.getState().refresh();
    const me = d.participants.find((p) => p.isMe);
    const finished = d.state === 'finished';
    return {
      id: d.id,
      playableId: d.challengeId,
      from: d.from,
      state: d.state,
      ...timing(d.endsAt, d.finishedAt),
      myRank: me?.rank ?? undefined,
      myBest: label(d.challengeId, me?.best),
      winner: d.winner ?? undefined,
      participants: d.participants.map((p) => participant(d.challengeId, p, finished)),
      participantCount: d.participants.length,
    };
  },

  accept: async (id) => {
    if (!isSupabaseConfigured) {
      set((s) => ({
        duels: s.duels.map((d) =>
          d.id === id ? { ...d, state: 'active', myRank: d.participants.length, participants: d.participants.map((p) => (p.me ? { ...p, status: 'accepted' } : p)) } : d,
        ),
      }));
      return undefined;
    }
    const r = await respondDuel(id, true);
    await get().refresh();
    return r.error;
  },

  // Reddeden katılımcılar listesinden çıkar (docs/07 §5.2).
  decline: async (id) => {
    if (!isSupabaseConfigured) {
      set((s) => ({ duels: s.duels.filter((d) => d.id !== id) }));
      return undefined;
    }
    const r = await respondDuel(id, false);
    await get().refresh();
    return r.error;
  },

  create: async (playableId, friends) => {
    if (isSupabaseConfigured) {
      const r = await createDuel(playableId, friends);
      if (r.id) await get().refresh();
      return r;
    }
    const id = `d${Date.now()}`;
    set((s) => ({
      duels: [
        {
          id,
          playableId,
          from: 'Deniz (sen)',
          state: 'active',
          daysLeft: 7,
          myRank: 1,
          participants: [{ name: 'Deniz (sen)', attempts: 0, status: 'sender', me: true }, ...friends.map((name) => ({ name, attempts: 0, status: 'waiting' as const }))],
        },
        ...s.duels,
      ],
    }));
    return { id };
  },

  clear: () => set({ duels: [], loaded: false }),
}));

export const useIncomingCount = () => useDuels((s) => s.duels.filter((d) => d.state === 'incoming').length);

/** Düello ekranları odaklanınca listeyi tazeler. */
export function useDuelsRefresh() {
  useFocusEffect(
    useCallback(() => {
      void useDuels.getState().refresh();
    }, []),
  );
}
