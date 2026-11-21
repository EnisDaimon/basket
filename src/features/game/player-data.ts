import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import type { IconName } from '@/components/icon/icon';
import { maxScore, type Playable } from '@/data/catalog';
import { MOCK_ATTEMPTS, MOCK_BEST, MOCK_RECENT } from '@/data/mock-player';
import { HISTORY, ME, type HistoryItem, type PlayerProfile } from '@/data/mock-profile';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { playableIcon } from '@/features/duels/format';
import { isSupabaseConfigured } from '@/lib/supabase';

import { usePlayer, type AttemptRow, type Totals } from './player-store';

// Ekranların okuduğu oyuncu verisi. Supabase bağlıysa player-store'dan, değilse (tasarım/sahte mod) mock'tan.

/** "24/30" (challenge) ya da "27 puan" (zamana karşı). */
export function scoreLabel(p: Playable, score: number, t: TFunction) {
  return p.type === 'CHALLENGE' ? `${score}/${maxScore(p)}` : t('profile.scorePoints', { n: score });
}

/** Challenge başına en iyi skor etiketi; hiç geçerli denemesi yoksa undefined. */
export function useBestLabel(): (p: Playable) => string | undefined {
  const { t } = useTranslation();
  const stats = usePlayer((s) => s.stats);
  if (!isSupabaseConfigured) return (p) => MOCK_BEST[p.id];
  return (p) => {
    const best = stats[p.id]?.best;
    return best == null ? undefined : scoreLabel(p, best, t);
  };
}

export function useAttemptCount(id: string) {
  const n = usePlayer((s) => s.stats[id]?.attempts ?? 0);
  return isSupabaseConfigured ? n : (MOCK_ATTEMPTS[id] ?? 0);
}

export function useTotals(): Totals {
  const totals = usePlayer((s) => s.totals);
  return isSupabaseConfigured ? totals : ME.totals;
}

function dayLabel(iso: string, t: TFunction) {
  const d = new Date(iso);
  const today = new Date();
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(today) - start(d)) / 86_400_000);
  if (diff === 0) return t('profile.today');
  if (diff === 1) return t('profile.yesterday');
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
}

function toHistory(a: AttemptRow, p: Playable, best: number | undefined, t: TFunction): HistoryItem {
  const time = new Date(a.completedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const note =
    a.status === 'practice' ? t('profile.trainingNote') : a.status === 'under_review' ? t('profile.reviewNote') : a.status === 'rejected' ? t('profile.rejectedNote') : undefined;
  const pct = a.shotsCount ? Math.round((a.made / a.shotsCount) * 100) : 0;
  return {
    attemptId: a.id,
    playableId: a.challengeId,
    day: dayLabel(a.completedAt, t),
    when: a.status === 'practice' ? (note as string) : note ? `${time} · ${note}` : time,
    score: scoreLabel(p, a.score, t),
    label: p.type === 'CHALLENGE' ? t('profile.accuracyPct', { pct }) : t('profile.madeCount', { n: a.made }),
    // Rekor denemesi vurgulanır.
    success: a.status === 'valid' && best != null && a.score === best,
    training: a.status === 'practice',
  };
}

/** E3 oyun geçmişi (en yeni önce). Katalogda karşılığı olmayan denemeler atlanır. */
export function useHistory(): HistoryItem[] {
  const { t } = useTranslation();
  const attempts = usePlayer((s) => s.attempts);
  const stats = usePlayer((s) => s.stats);
  if (!isSupabaseConfigured) return HISTORY;
  return attempts.flatMap((a) => {
    const p = findAnyPlayable(a.challengeId);
    return p ? [toHistory(a, p, stats[a.challengeId]?.best, t)] : [];
  });
}

export type RecentItem = { key: string; playableId: string; title: string; meta: string; score: string; label: string; success: boolean; icon: IconName; tone: 'neutral' | 'brand' };

/** B1 "Son oynananlar": challenge başına en son deneme, en fazla n tane. */
export function useRecent(n = 3): RecentItem[] {
  const history = useHistory();
  if (!isSupabaseConfigured) {
    return MOCK_RECENT.map((r) => ({ key: r.id, playableId: r.id, title: r.title, meta: r.meta, score: r.score, label: r.label, success: r.success, icon: r.icon, tone: r.icon === 'flame' ? 'brand' : 'neutral' }));
  }
  const seen = new Set<string>();
  const items: RecentItem[] = [];
  for (const h of history) {
    if (seen.has(h.playableId)) continue;
    const p = findAnyPlayable(h.playableId);
    if (!p) continue;
    seen.add(h.playableId);
    items.push({ key: h.attemptId, playableId: h.playableId, title: p.name, meta: `${h.day} · ${h.when}`, score: h.score, label: h.label, success: h.success, ...playableIcon(p) });
    if (items.length >= n) break;
  }
  return items;
}

/** E1 "En iyi skorlar": en çok oynanan n challenge'ın en iyi skoru. */
export function useMyBests(n = 3): PlayerProfile['bests'] {
  const { t } = useTranslation();
  const stats = usePlayer((s) => s.stats);
  if (!isSupabaseConfigured) return ME.bests;
  return Object.entries(stats)
    .filter(([, s]) => s.best != null)
    .sort((a, b) => b[1].attempts - a[1].attempts)
    .flatMap(([id, s]) => {
      const p = findAnyPlayable(id);
      return p ? [{ id, best: scoreLabel(p, s.best as number, t), attempts: s.attempts }] : [];
    })
    .slice(0, n);
}
