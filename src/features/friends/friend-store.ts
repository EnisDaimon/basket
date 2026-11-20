import { create } from 'zustand';

import { FRIEND_COUNT, FRIENDS_LIST, REQUESTS, SENT_REQUESTS } from '@/data/mock-profile';

// MOCK arkadaşlık durumu. TODO(supabase): friendships tablosu + realtime.

type Person = { name: string; handle: string };
type Request = Person & { meta: string };

type State = {
  friends: Person[];
  friendCount: number;
  incoming: Request[];
  sent: Person[];
  accept: (handle: string) => void;
  decline: (handle: string) => void;
  send: (p: Person) => void;
  cancel: (handle: string) => void;
};

export const useFriends = create<State>((set) => ({
  friends: FRIENDS_LIST,
  friendCount: FRIEND_COUNT,
  incoming: REQUESTS,
  sent: SENT_REQUESTS,
  accept: (handle) =>
    set((s) => {
      const r = s.incoming.find((x) => x.handle === handle);
      if (!r) return s;
      return { incoming: s.incoming.filter((x) => x.handle !== handle), friends: [{ name: r.name, handle: r.handle }, ...s.friends], friendCount: s.friendCount + 1 };
    }),
  decline: (handle) => set((s) => ({ incoming: s.incoming.filter((x) => x.handle !== handle) })),
  send: (p) => set((s) => (s.sent.some((x) => x.handle === p.handle) ? s : { sent: [...s.sent, p] })),
  cancel: (handle) => set((s) => ({ sent: s.sent.filter((x) => x.handle !== handle) })),
}));
