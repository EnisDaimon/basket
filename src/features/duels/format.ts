import type { TFunction } from 'i18next';

import type { IconName } from '@/components/icon/icon';
import type { Playable } from '@/data/catalog';
import type { Duel } from '@/data/mock-duels';

export function duelTime(d: Duel, t: TFunction) {
  if (d.state === 'finished') return t('duels.finishedAgo', { count: d.finishedDaysAgo ?? 0 });
  if (d.hoursLeft != null) return t('duels.daysHoursLeft', { days: d.daysLeft, hours: d.hoursLeft });
  return t('duels.daysLeft', { count: d.daysLeft ?? 0 });
}

export function playableIcon(p: Playable): { icon: IconName; tone: 'neutral' | 'brand' } {
  return p.type === 'ZAMANA_KARSI' ? { icon: 'timer', tone: 'brand' } : { icon: 'target', tone: 'neutral' };
}
