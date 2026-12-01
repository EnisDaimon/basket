import { useEffect } from 'react';

import { useSession } from '@/features/auth/session-store';
import { useDuels } from '@/features/duels/duel-store';
import { useFriends } from '@/features/friends/friend-store';
import { useLive } from '@/features/realtime/live-store';
import { supabase } from '@/lib/supabase';

// Realtime (h_realtime). Sunucu, değişiklikten etkilenen kullanıcının gizli user:<id> kanalına sinyal gönderir.
// Sinyal veri taşımaz; ilgili store tazelenir ya da açık ekranlar "tick" değişince yeniden yükler.

/** Art arda gelen sinyalleri (ör. bir düellonun 10 katılımcısı) tek yenilemeye indirir. */
function debounce(fn: () => void, ms = 400) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return () => {
    if (t) clearTimeout(t);
    t = setTimeout(fn, ms);
  };
}

const refreshDuels = debounce(() => void useDuels.getState().refresh());
const refreshFriends = debounce(() => void useFriends.getState().refresh());
const bumpLeagues = debounce(() => useLive.setState((s) => ({ leagueTick: s.leagueTick + 1 })));

/** Kök layout'ta bir kez: giriş yapılınca kullanıcının kanalına abone olur. */
export function useRealtime() {
  const userId = useSession((s) => (s.status === 'signedIn' ? s.userId : undefined));

  useEffect(() => {
    const client = supabase;
    if (!client || !userId) return;
    let cancelled = false;
    let channel: ReturnType<typeof client.channel> | undefined;

    void client.realtime.setAuth().then(() => {
      if (cancelled) return;
      channel = client
        .channel(`user:${userId}`, { config: { private: true } })
        .on('broadcast', { event: 'duels' }, ({ payload }) => {
          const id = (payload as { duel_id?: string } | undefined)?.duel_id;
          if (id) useLive.setState((s) => ({ duelTick: { ...s.duelTick, [id]: (s.duelTick[id] ?? 0) + 1 } }));
          refreshDuels();
        })
        .on('broadcast', { event: 'friends' }, refreshFriends)
        .on('broadcast', { event: 'league' }, bumpLeagues)
        .subscribe((status) => {
          // İlk bağlantıda ve kopup yeniden bağlanınca: arada kaçan sinyaller için bir kez tazele.
          if (status === 'SUBSCRIBED') {
            refreshDuels();
            refreshFriends();
            bumpLeagues();
          }
        });
    });

    return () => {
      cancelled = true;
      if (channel) void client.removeChannel(channel);
    };
  }, [userId]);
}
