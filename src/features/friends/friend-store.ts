import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { create } from 'zustand';

import { FRIEND_COUNT, FRIENDS_LIST, REQUESTS, SENT_REQUESTS } from '@/data/mock-profile';
import { isSupabaseConfigured } from '@/lib/supabase';

import { fetchFriends, fetchRequests, removeFriendship, respondFriendRequest, sendFriendRequest, type SocialError } from './social-service';

// Arkadaşlık durumu. Gerçek modda sunucudan (my_friends, my_friend_requests); sahte modda Figma örnekleri.

type Person = { name: string; handle: string; city?: string; avatarPath?: string | null };
type Request = Person & { meta: string };

type State = {
  friends: Person[];
  friendCount: number;
  incoming: Request[];
  sent: Person[];
  loaded: boolean;
  refresh: () => Promise<void>;
  accept: (handle: string) => Promise<SocialError | undefined>;
  decline: (handle: string) => Promise<SocialError | undefined>;
  send: (p: Person) => Promise<SocialError | undefined>;
  cancel: (handle: string) => Promise<SocialError | undefined>;
  remove: (handle: string) => Promise<SocialError | undefined>;
  clear: () => void;
};

const daysAgo = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return d <= 0 ? 'Bugün' : d === 1 ? 'Dün' : `${d} gün önce`;
};

export const useFriends = create<State>((set, get) => {
  /** Sunucu işlemi, sonra listeyi tazele. Sahte modda yerel değişiklik. */
  const op = async (remote: () => Promise<{ error?: SocialError }>, local: () => void) => {
    if (!isSupabaseConfigured) {
      local();
      return undefined;
    }
    const res = await remote();
    await get().refresh();
    return res.error;
  };

  return {
    friends: isSupabaseConfigured ? [] : FRIENDS_LIST,
    friendCount: isSupabaseConfigured ? 0 : FRIEND_COUNT,
    incoming: isSupabaseConfigured ? [] : REQUESTS,
    sent: isSupabaseConfigured ? [] : SENT_REQUESTS,
    loaded: !isSupabaseConfigured,

    refresh: async () => {
      if (!isSupabaseConfigured) return;
      const [f, r] = await Promise.all([fetchFriends(), fetchRequests()]);
      if (f.error || r.error) return;
      const friends = (f.data ?? []).map((x) => ({ name: x.name, handle: x.username, city: x.city, avatarPath: x.avatarPath }));
      const reqs = r.data ?? [];
      set({
        loaded: true,
        friends,
        friendCount: friends.length,
        incoming: reqs.filter((x) => x.direction === 'incoming').map((x) => ({ name: x.name, handle: x.username, city: x.city, meta: daysAgo(x.createdAt) })),
        sent: reqs.filter((x) => x.direction === 'outgoing').map((x) => ({ name: x.name, handle: x.username, city: x.city })),
      });
    },

    accept: (handle) =>
      op(
        () => respondFriendRequest(handle, true),
        () =>
          set((s) => {
            const r = s.incoming.find((x) => x.handle === handle);
            if (!r) return s;
            return { incoming: s.incoming.filter((x) => x.handle !== handle), friends: [{ name: r.name, handle: r.handle }, ...s.friends], friendCount: s.friendCount + 1 };
          }),
      ),
    decline: (handle) => op(() => respondFriendRequest(handle, false), () => set((s) => ({ incoming: s.incoming.filter((x) => x.handle !== handle) }))),
    send: (p) => op(() => sendFriendRequest(p.handle), () => set((s) => (s.sent.some((x) => x.handle === p.handle) ? s : { sent: [...s.sent, p] }))),
    cancel: (handle) => op(() => removeFriendship(handle), () => set((s) => ({ sent: s.sent.filter((x) => x.handle !== handle) }))),
    remove: (handle) =>
      op(() => removeFriendship(handle), () => set((s) => ({ friends: s.friends.filter((x) => x.handle !== handle), friendCount: s.friendCount - 1 }))),
    clear: () => set({ friends: [], friendCount: 0, incoming: [], sent: [], loaded: false }),
  };
});

/** Ekran odaklanınca arkadaş listesini ve istekleri tazeler (gerçek mod). */
export function useFriendsRefresh() {
  useFocusEffect(
    useCallback(() => {
      void useFriends.getState().refresh();
    }, []),
  );
}
