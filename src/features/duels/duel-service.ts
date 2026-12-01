import type { Playable, Step } from '@/data/catalog';
import type { ZoneCode } from '@/data/zones';
import { supabase } from '@/lib/supabase';

// Düello ve özel challenge sunucu çağrıları (docs/07 §5, docs/02 §5).

export type DuelError = 'premiumRequired' | 'rateLimited' | 'noRecipients' | 'tooMany' | 'notInvited' | 'invalid' | 'network';

const CODES: Record<string, DuelError> = {
  premium_required: 'premiumRequired',
  rate_limited: 'rateLimited',
  no_recipients: 'noRecipients',
  too_many: 'tooMany',
  not_invited: 'notInvited',
  invalid_name: 'invalid',
  invalid_steps: 'invalid',
  invalid_zones: 'invalid',
  invalid_time: 'invalid',
};
const toError = (e: { message?: string } | null): DuelError | undefined => (e ? (CODES[e.message ?? ''] ?? 'network') : undefined);

function db() {
  if (!supabase) throw new Error('supabase_not_configured');
  return supabase;
}

// ---------------------------------------------------------------- özel challenge
type ChallengeRow = {
  id: string;
  type: 'CHALLENGE' | 'ZAMANA_KARSI';
  name: string;
  description: string;
  difficulty: 'KOLAY' | 'ORTA' | 'ZOR';
  steps: unknown;
  allowed_zones: string[] | null;
  duration_sec: number | null;
  extra_rules: unknown;
  created_by: string | null;
};

export function rowToPlayable(r: ChallengeRow): Playable {
  if (r.type === 'CHALLENGE') {
    return { id: r.id, type: 'CHALLENGE', name: r.name, description: r.description, difficulty: r.difficulty, steps: (r.steps as Step[]) ?? [], timeLimitSec: r.duration_sec ?? undefined };
  }
  return {
    id: r.id,
    type: 'ZAMANA_KARSI',
    name: r.name,
    description: r.description,
    difficulty: r.difficulty,
    durationSec: r.duration_sec ?? 60,
    allowedZones: (r.allowed_zones ?? []) as ZoneCode[],
    noRepeatZone: Boolean((r.extra_rules as { no_repeat_zone?: boolean } | null)?.no_repeat_zone),
  };
}

/** Görebildiğin özel challenge'lar: kendi oluşturdukların ve davet edildiğin düellolardakiler (RLS). */
export async function fetchCustomChallenges(): Promise<{ mine: Playable[]; others: Playable[] } | undefined> {
  const { data, error } = await db().from('challenges').select('id, type, name, description, difficulty, steps, allowed_zones, duration_sec, extra_rules, created_by').eq('source', 'CUSTOM').order('published_at', { ascending: false });
  if (error) return undefined;
  const me = (await db().auth.getSession()).data.session?.user.id;
  const rows = data as ChallengeRow[];
  return { mine: rows.filter((r) => r.created_by === me).map(rowToPlayable), others: rows.filter((r) => r.created_by !== me).map(rowToPlayable) };
}

export async function createCustomChallenge(p: Playable): Promise<{ id?: string; error?: DuelError }> {
  const body =
    p.type === 'CHALLENGE'
      ? { type: 'CHALLENGE', name: p.name, steps: p.steps, time_limit_sec: p.timeLimitSec ?? null }
      : { type: 'ZAMANA_KARSI', name: p.name, allowed_zones: p.allowedZones, duration_sec: p.durationSec, no_repeat_zone: Boolean(p.noRepeatZone) };
  const { data, error } = await db().rpc('create_custom_challenge', { p: body });
  return error ? { error: toError(error) } : { id: data ?? undefined };
}

// ---------------------------------------------------------------- düello
export type DuelRow = {
  id: string;
  challengeId: string;
  from: string;
  state: 'incoming' | 'active' | 'finished';
  endsAt: string;
  finishedAt: string | null;
  participants: number;
  myBest: number | null;
  myAttempts: number;
  myRank: number | null;
  winner: string | null;
  won: boolean;
};

export async function fetchDuels(): Promise<DuelRow[] | undefined> {
  const { data, error } = await db().rpc('my_duels');
  if (error) return undefined;
  return data.map((d) => ({
    id: d.id,
    challengeId: d.challenge_id,
    from: d.from_name,
    state: d.state as DuelRow['state'],
    endsAt: d.ends_at,
    finishedAt: d.finished_at,
    participants: d.participants,
    myBest: d.my_best,
    myAttempts: d.my_attempts,
    myRank: d.my_rank,
    winner: d.winner_name,
    won: Boolean(d.won),
  }));
}

export type DuelParticipantRow = { username: string | null; name: string | null; status: 'sender' | 'accepted' | 'invited'; best: number | null; attempts: number; isMe: boolean; rank: number | null };
export type DuelDetailRow = { id: string; challengeId: string; state: DuelRow['state']; from: string; winner: string | null; endsAt: string; finishedAt: string | null; participants: DuelParticipantRow[] };

export async function fetchDuelDetail(id: string): Promise<DuelDetailRow | undefined> {
  const { data, error } = await db().rpc('duel_detail', { p_duel: id });
  if (error || !data) return undefined;
  const d = data as unknown as {
    id: string;
    challenge_id: string;
    state: DuelRow['state'];
    from: string;
    winner: string | null;
    ends_at: string;
    finished_at: string | null;
    participants: { username: string | null; name: string | null; status: DuelParticipantRow['status']; best: number | null; attempts: number; is_me: boolean; rank: number | null }[];
  };
  return {
    id: d.id,
    challengeId: d.challenge_id,
    state: d.state,
    from: d.from,
    winner: d.winner,
    endsAt: d.ends_at,
    finishedAt: d.finished_at,
    participants: d.participants.map((p) => ({ username: p.username, name: p.name, status: p.status, best: p.best, attempts: p.attempts, isMe: p.is_me, rank: p.rank })),
  };
}

export async function createDuel(challengeId: string, usernames: string[]): Promise<{ id?: string; error?: DuelError }> {
  const { data, error } = await db().rpc('create_duel', { p_challenge: challengeId, p_usernames: usernames });
  return error ? { error: toError(error) } : { id: data ?? undefined };
}

export async function respondDuel(id: string, accept: boolean): Promise<{ error?: DuelError }> {
  const { error } = await db().rpc('respond_duel', { p_duel: id, p_accept: accept });
  return { error: toError(error) };
}
