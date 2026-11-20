import { create } from 'zustand';

import { DUELS, type Duel } from '@/data/mock-duels';

// MOCK düello durumu: kabul / ret / gönder ekranlar arasında tutarlı kalsın diye.
// TODO(supabase): respond-duel, create-duel edge functions + Realtime.

type State = {
  duels: Duel[];
  accept: (id: string) => void;
  decline: (id: string) => void;
  create: (playableId: string, friends: string[]) => string;
};

export const useDuels = create<State>((set) => ({
  duels: DUELS,
  accept: (id) =>
    set((s) => ({
      duels: s.duels.map((d) =>
        d.id === id
          ? { ...d, state: 'active', myRank: d.participants.length, participants: d.participants.map((p) => (p.me ? { ...p, status: 'accepted' } : p)) }
          : d,
      ),
    })),
  // Reddeden katılımcılar listesinden çıkar (docs/07 §5.2).
  decline: (id) => set((s) => ({ duels: s.duels.filter((d) => d.id !== id) })),
  create: (playableId, friends) => {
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
    return id;
  },
}));

export const useIncomingCount = () => useDuels((s) => s.duels.filter((d) => d.state === 'incoming').length);
