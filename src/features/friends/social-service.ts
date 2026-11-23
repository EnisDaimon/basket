import { supabase } from '@/lib/supabase';

// Arkadaşlık, arama, oyuncu profili, engelleme (docs/02 §5, docs/08 §6). Hepsi yetkili RPC'ler.

export type SocialError = 'notFound' | 'rateLimited' | 'self' | 'noRequest' | 'cityLocked' | 'network';
export type Relationship = 'self' | 'friend' | 'requested' | 'incoming' | 'none';

const CODES: Record<string, SocialError> = {
  not_found: 'notFound',
  rate_limited: 'rateLimited',
  self: 'self',
  no_request: 'noRequest',
  city_locked: 'cityLocked',
};
const toError = (e: { message?: string } | null): SocialError | undefined => (e ? (CODES[e.message ?? ''] ?? 'network') : undefined);

function db() {
  if (!supabase) throw new Error('supabase_not_configured');
  return supabase;
}

async function call<T>(p: PromiseLike<{ data: T | null; error: { message?: string } | null }>): Promise<{ data?: T; error?: SocialError }> {
  const { data, error } = await p;
  return error ? { error: toError(error) } : { data: data ?? undefined };
}

export type FriendRow = { username: string; name: string; city: string; avatarPath: string | null };
export type RequestRow = { username: string; name: string; city: string; direction: 'incoming' | 'outgoing'; createdAt: string };
export type SearchRow = FriendRow & { relationship: Relationship };

export async function fetchFriends() {
  const res = await call(db().rpc('my_friends'));
  return { ...res, data: res.data?.map((r) => ({ username: r.username, name: r.name, city: r.city, avatarPath: r.avatar_path })) };
}

export async function fetchRequests() {
  const res = await call(db().rpc('my_friend_requests'));
  return {
    ...res,
    data: res.data?.map((r) => ({ username: r.username, name: r.name, city: r.city, direction: r.direction as RequestRow['direction'], createdAt: r.created_at })),
  };
}

export async function searchPlayers(q: string) {
  const res = await call(db().rpc('search_players', { p_query: q }));
  return {
    ...res,
    data: res.data?.map((r) => ({ username: r.username, name: r.name, city: r.city, avatarPath: r.avatar_path, relationship: r.relationship as Relationship })),
  };
}

export const sendFriendRequest = (username: string) => call(db().rpc('send_friend_request', { p_username: username }));
export const respondFriendRequest = (username: string, accept: boolean) => call(db().rpc('respond_friend_request', { p_username: username, p_accept: accept }));
export const removeFriendship = (username: string) => call(db().rpc('remove_friendship', { p_username: username }));
export const blockUser = (username: string) => call(db().rpc('block_user', { p_username: username }));
export const reportUser = (username: string, reason: string) => call(db().rpc('report_user', { p_username: username, p_reason: reason }));
export const myInviteCode = () => call(db().rpc('my_friend_invite_code'));
export const resolveInviteCode = (code: string) => call(db().rpc('resolve_friend_invite', { p_code: code }));

export type PlayerProfileData = {
  username: string;
  name: string;
  city: string;
  cityRank: number | null;
  avatarPath: string | null;
  private: boolean;
  relationship: Relationship;
  canView: boolean;
  totals?: { challenge: number; time: number; games: number };
  bests?: { challengeId: string; best: number; attempts: number }[];
  badges?: { period: string; board: string; rank: number; city: string | null }[];
};

/** E2. Engel ilişkisi varsa ya da hesap silinmişse null döner. */
export async function fetchPlayerProfile(username: string): Promise<{ data?: PlayerProfileData | null; error?: SocialError }> {
  const res = await call(db().rpc('player_profile', { p_username: username }));
  if (res.error) return { error: res.error };
  const d = res.data as unknown as Record<string, unknown> | null;
  if (!d) return { data: null };
  const bests = (d.bests as { challenge_id: string; best: number; attempts: number }[] | null) ?? undefined;
  return {
    data: {
      username: d.username as string,
      name: d.name as string,
      city: d.city as string,
      cityRank: (d.city_rank as number | null) ?? null,
      avatarPath: (d.avatar_path as string | null) ?? null,
      private: Boolean(d.private),
      relationship: d.relationship as Relationship,
      canView: Boolean(d.can_view),
      totals: (d.totals as PlayerProfileData['totals']) ?? undefined,
      bests: bests?.map((b) => ({ challengeId: b.challenge_id, best: b.best, attempts: b.attempts })),
      badges: (d.badges as PlayerProfileData['badges']) ?? undefined,
    },
  };
}

/** Profil fotoğrafının herkese açık adresi (avatars kovası). Güncellemede önbelleği kırmak için sürüm eklenir. */
export function avatarUrl(path: string | null | undefined) {
  if (!path || !supabase) return undefined;
  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}

export const inviteUrl = (code: string) => `https://basket.app/i/${code}`;
