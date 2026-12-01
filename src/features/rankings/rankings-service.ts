import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Entry, Mode, Period, Scope } from '@/data/mock-rankings';
import { useLeagueTick } from '@/features/realtime/live-store';
import { supabase } from '@/lib/supabase';

// Sıralama ve lig verisi (docs/02 §5–§6). Hepsi yetkili RPC'ler; tablolara doğrudan erişim yok.

export type RankError = 'premiumRequired' | 'rateLimited' | 'leagueFull' | 'invalidInvite' | 'notMember' | 'ownerCannotLeave' | 'notFriend' | 'network';

const CODES: Record<string, RankError> = {
  premium_required: 'premiumRequired',
  rate_limited: 'rateLimited',
  league_full: 'leagueFull',
  invalid_invite: 'invalidInvite',
  not_member: 'notMember',
  not_owner: 'notMember',
  owner_cannot_leave: 'ownerCannotLeave',
  not_friend: 'notFriend',
};

/** Postgres'in raise ettiği kısa kodu (ör. premium_required) uygulama hatasına çevirir. */
const toError = (e: { message?: string } | null): RankError | undefined => (e ? (CODES[e.message ?? ''] ?? 'network') : undefined);

const dbMode = (m: Mode): 'CHALLENGE' | 'ZAMANA_KARSI' => (m === 'challenge' ? 'CHALLENGE' : 'ZAMANA_KARSI');
const dbPeriod = (p: Period) => (p === 'allTime' ? 'all' : 'season');

// ---------------------------------------------------------------- sezon
// Türkiye 2016'dan beri sabit UTC+3. Sezon her ayın 1'i 00:00'da (Türkiye) başlar (docs/01 §6.8).
const TR_OFFSET_MS = 3 * 3_600_000;
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function seasonInfo(now = new Date()) {
  const tr = new Date(now.getTime() + TR_OFFSET_MS);
  const y = tr.getUTCFullYear();
  const m = tr.getUTCMonth();
  const end = Date.UTC(y, m + 1, 1) - TR_OFFSET_MS;
  return { month: MONTHS[m] as string, daysLeft: Math.max(1, Math.ceil((end - now.getTime()) / 86_400_000)) };
}

/** "2026-10" → "Ekim 2026" (rozetler). */
export const periodLabel = (period: string) => {
  const [y, m] = period.split('-');
  return `${MONTHS[Number(m) - 1] ?? ''} ${y}`;
};

// ---------------------------------------------------------------- tablolar
export type BoardQuery = { scope: Exclude<Scope, 'leagues'> | 'league'; mode: Mode; period: Period; view: string; leagueId?: string };
export type Board = { rows: Entry[]; me?: Entry; players: number; city?: string };

type Position = { rank: number | null; score: number | null; players: number; change: number | null; games: number; city: string | null };

export async function fetchBoard(q: BoardQuery, names: { me: string; hidden: string }): Promise<{ board?: Board; error?: RankError }> {
  if (!supabase) return { error: 'network' };
  const args = {
    p_scope: q.scope,
    p_mode: dbMode(q.mode),
    p_period: dbPeriod(q.period),
    p_challenge: q.view === 'total' ? undefined : q.view,
    p_league: q.leagueId,
  };
  const [rows, pos] = await Promise.all([supabase.rpc('leaderboard', { ...args, p_limit: 100 }), supabase.rpc('my_position', args)]);
  if (rows.error || pos.error) return { error: toError(rows.error ?? pos.error) };
  const p = pos.data as unknown as Position;
  const entries: Entry[] = rows.data.map((r) => ({
    rank: r.rank,
    name: r.hidden ? names.hidden : r.is_me ? names.me : r.name,
    games: r.games,
    score: r.score,
    change: r.change ?? undefined,
    hidden: r.hidden,
    me: r.is_me,
    handle: r.username ?? undefined,
    avatarPath: r.avatar_path,
  }));
  const me: Entry | undefined =
    p.rank != null ? { rank: p.rank, name: names.me, games: p.games, score: p.score ?? 0, change: p.change ?? undefined, me: true } : undefined;
  return { board: { rows: entries, me, players: p.players, city: p.city ?? undefined } };
}

/** Tablo kancası: seçiciler değişince ve ekran odaklanınca yeniden yükler. */
export function useBoard(q: BoardQuery, names: { me: string; hidden: string }, enabled = true) {
  const [state, setState] = useState<{ board?: Board; error?: RankError; loading: boolean }>({ loading: enabled });
  // Lig tablosu realtime sinyaliyle de yenilenir (h_realtime).
  const tick = useLeagueTick();
  const base = `${q.scope}|${q.mode}|${q.period}|${q.view}|${q.leagueId ?? ''}`;
  const key = `${base}|${q.scope === 'league' ? tick : 0}`;
  // Seçici değişince yükleniyor göstergesi; aynı tablonun sessiz tazelenmesinde (sinyal, odak) eski tablo ekranda kalır.
  const shown = useRef<string | undefined>(undefined);

  const load = useCallback(() => {
    if (!enabled) return () => {};
    let cancelled = false;
    if (shown.current !== base) setState((s) => ({ ...s, loading: true }));
    void fetchBoard(q, names).then((res) => {
      if (cancelled) return;
      shown.current = base;
      setState({ ...res, loading: false });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key, sorgunun bütün alanlarını içeriyor
  }, [key, enabled, names.me, names.hidden]);

  useFocusEffect(load);
  return state;
}

// ---------------------------------------------------------------- challenge detayı (B4)
export type ChallengeRanks = { city: number | null; country: number | null; league: number | null };

export function useChallengeRanks(challengeId: string, enabled: boolean) {
  const [ranks, setRanks] = useState<ChallengeRanks>();
  useEffect(() => {
    if (!enabled || !supabase) return;
    let cancelled = false;
    void supabase.rpc('my_challenge_ranks', { p_challenge: challengeId }).then(({ data }) => {
      if (!cancelled && data) setRanks(data as unknown as ChallengeRanks);
    });
    return () => {
      cancelled = true;
    };
  }, [challengeId, enabled]);
  return ranks;
}

/** B1 ve E1'deki "İzmir · #34": bu sezon şehir challenge tablosundaki sıran. */
export function useMyCityRank(enabled: boolean) {
  const [rank, setRank] = useState<number | null>();
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !supabase) return;
      let cancelled = false;
      void supabase.rpc('my_position', { p_scope: 'city', p_mode: 'CHALLENGE', p_period: 'season' }).then(({ data }) => {
        if (!cancelled && data) setRank((data as unknown as Position).rank);
      });
      return () => {
        cancelled = true;
      };
    }, [enabled]),
  );
  return rank;
}

// ---------------------------------------------------------------- ligler
export type LeagueSummary = { id: string; name: string; members: number; owner: string; ownedByMe: boolean; myRank: number | null };
export type LeagueMember = { userId: string; name: string; username: string; role: 'owner' | 'member'; isMe: boolean };
export type LeagueDetail = { id: string; name: string; owner: string; owned: boolean; members: LeagueMember[] };
export type InvitePreview = { valid: false } | { valid: true; leagueId: string; name: string; owner: string; members: number; max: number; full: boolean; member: boolean };

export function useMyLeagues(enabled: boolean) {
  const [state, setState] = useState<{ leagues?: LeagueSummary[]; error?: RankError }>({});
  const tick = useLeagueTick();
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !supabase) return;
      let cancelled = false;
      void supabase.rpc('my_leagues').then(({ data, error }) => {
        if (cancelled) return;
        if (error) return setState((s) => ({ ...s, error: toError(error) }));
        setState({
          leagues: data.map((l) => ({ id: l.id, name: l.name, members: l.members, owner: l.owner_name, ownedByMe: l.owned, myRank: l.my_rank })),
        });
      });
      return () => {
        cancelled = true;
      };
      // tick: realtime sinyaliyle yeniden yükleme.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enabled, tick]),
  );
  return state;
}

export function useLeague(id: string, enabled: boolean) {
  const [state, setState] = useState<{ league?: LeagueDetail; error?: RankError; loading: boolean }>({ loading: enabled });
  const [version, setVersion] = useState(0);
  const tick = useLeagueTick();
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !supabase) return;
      let cancelled = false;
      void supabase.rpc('league_detail', { p_league: id }).then(({ data, error }) => {
        if (cancelled) return;
        if (error) return setState({ error: toError(error), loading: false });
        const d = data as unknown as { id: string; name: string; owner: string; owned: boolean; members: { user_id: string; name: string; username: string; role: 'owner' | 'member'; is_me: boolean }[] };
        setState({
          loading: false,
          league: { id: d.id, name: d.name, owner: d.owner, owned: d.owned, members: d.members.map((m) => ({ userId: m.user_id, name: m.name, username: m.username, role: m.role, isMe: m.is_me })) },
        });
      });
      return () => {
        cancelled = true;
      };
      // version: reload() ile yeniden yükleme tetikleyicisi.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, enabled, version, tick]),
  );
  return { ...state, reload: () => setVersion((v) => v + 1) };
}

async function call<T>(p: PromiseLike<{ data: T | null; error: { message?: string } | null }>): Promise<{ data?: T; error?: RankError }> {
  const { data, error } = await p;
  return error ? { error: toError(error) } : { data: data ?? undefined };
}

const db = () => {
  if (!supabase) throw new Error('supabase_not_configured');
  return supabase;
};

export const createLeague = (name: string) => call(db().rpc('create_league', { p_name: name })) as Promise<{ data?: { id: string; code: string }; error?: RankError }>;
export const leagueInviteCode = (id: string) => call(db().rpc('league_invite_code', { p_league: id }));
export const refreshLeagueInvite = (id: string) => call(db().rpc('refresh_league_invite', { p_league: id }));
export const joinLeague = (code: string) => call(db().rpc('join_league', { p_code: code }));
export const leaveLeague = (id: string) => call(db().rpc('leave_league', { p_league: id }));
export const removeLeagueMember = (id: string, userId: string) => call(db().rpc('remove_league_member', { p_league: id, p_user: userId }));
export const renameLeague = (id: string, name: string) => call(db().rpc('rename_league', { p_league: id, p_name: name }));
export const deleteLeague = (id: string) => call(db().rpc('delete_league', { p_league: id }));

export async function previewInvite(code: string): Promise<{ data?: InvitePreview; error?: RankError }> {
  const res = await call(db().rpc('league_invite_preview', { p_code: code }));
  if (!res.data) return { error: res.error };
  const d = res.data as unknown as { valid: boolean; league_id: string; name: string; owner: string; members: number; max: number; full: boolean; member: boolean };
  return { data: d.valid ? { valid: true, leagueId: d.league_id, name: d.name, owner: d.owner, members: d.members, max: d.max, full: d.full, member: d.member } : { valid: false } };
}

// ---------------------------------------------------------------- arkadaşı lige davet (C5, C6) ve gelen davetler
export type LeagueCandidate = { username: string; name: string; invited: boolean; invitedAt: string | null };
export type IncomingLeagueInvite = { leagueId: string; name: string; inviter: string; members: number };

/** Kurucunun arkadaşları (lig üyesi olmayanlar) ve davet durumları. Davet listesi değişince realtime ile tazelenir. */
export function useLeagueCandidates(id: string, enabled: boolean) {
  const [state, setState] = useState<{ candidates?: LeagueCandidate[]; error?: RankError }>({});
  const [version, setVersion] = useState(0);
  const tick = useLeagueTick();
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !supabase) return;
      let cancelled = false;
      void supabase.rpc('league_invite_candidates', { p_league: id }).then(({ data, error }) => {
        if (cancelled) return;
        if (error) return setState({ error: toError(error) });
        setState({ candidates: data.map((c) => ({ username: c.username, name: c.name, invited: c.invited, invitedAt: c.invited_at })) });
      });
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps -- version: reload(), tick: realtime
    }, [id, enabled, version, tick]),
  );
  return { ...state, reload: () => setVersion((v) => v + 1) };
}

/** Bana gelen lig davetleri (Ligler sekmesi). Push bildirimi gelmese de davet burada görünür. */
export function useIncomingLeagueInvites(enabled: boolean) {
  const [state, setState] = useState<{ invites?: IncomingLeagueInvite[]; error?: RankError }>({});
  const [version, setVersion] = useState(0);
  const tick = useLeagueTick();
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !supabase) return;
      let cancelled = false;
      void supabase.rpc('my_league_invites').then(({ data, error }) => {
        if (cancelled) return;
        if (error) return setState({ error: toError(error) });
        setState({ invites: data.map((i) => ({ leagueId: i.league_id, name: i.name, inviter: i.inviter, members: i.members })) });
      });
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps -- version: reload(), tick: realtime
    }, [enabled, version, tick]),
  );
  return { ...state, reload: () => setVersion((v) => v + 1) };
}

export const inviteFriendToLeague = (id: string, username: string) => call(db().rpc('invite_friend_to_league', { p_league: id, p_username: username }));
export const cancelLeagueFriendInvite = (id: string, username: string) => call(db().rpc('cancel_league_friend_invite', { p_league: id, p_username: username }));
export const acceptLeagueInvite = (id: string) => call(db().rpc('accept_league_invite', { p_league: id }));
export const declineLeagueInvite = (id: string) => call(db().rpc('decline_league_invite', { p_league: id }));

/** "3 gün önce" için tam gün sayısı (en az 0). */
export const daysSince = (iso: string | null) => (iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)) : 0);

// ---------------------------------------------------------------- rozetler (E1)
export type MyBadge = { period: string; board: string; rank: number; city: string | null };

export function useMyBadges(enabled: boolean) {
  const [badges, setBadges] = useState<MyBadge[]>();
  useEffect(() => {
    if (!enabled || !supabase) return;
    void supabase.rpc('my_badges').then(({ data }) => {
      if (data) setBadges(data);
    });
  }, [enabled]);
  return badges;
}

/** Davet linki: https://basket.app/l/<kod> (docs/03 §2). */
export const inviteLink = (code: string) => `basket.app/l/${code}`;

const MEDALS = ['gold', 'silver', 'bronze'] as const;

/** Rozet satırı → profil kartı (E1/E2). Kapsam: şehir adı ya da Türkiye. */
export function toBadge(b: { period: string; rank: number; city: string | null }) {
  return { medal: MEDALS[b.rank - 1] ?? 'bronze', season: periodLabel(b.period), rank: b.rank, scope: b.city ?? 'Türkiye' };
}
