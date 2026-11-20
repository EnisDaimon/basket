import type { TFunction } from 'i18next';

import { maxScore, totalShots, type Playable } from '@/data/catalog';
import { MIDS, THREES, ZONE_CODES, type ZoneCode } from '@/data/zones';

/** "5 üçlük bölgesi", "Bütün bölgeler" ... */
export function zonesSummary(zones: ZoneCode[]) {
  if (zones.length === ZONE_CODES.length) return 'Bütün bölgeler';
  if (zones.length === 1 && zones[0] === 'SERBEST') return 'Serbest atış';
  if (zones.every((z) => THREES.includes(z))) return `${zones.length} üçlük bölgesi`;
  if (zones.every((z) => MIDS.includes(z))) return `${zones.length} orta mesafe bölgesi`;
  return `${zones.length} bölge`;
}

export function playableMeta(p: Playable, t: TFunction) {
  if (p.type === 'ZAMANA_KARSI') {
    const extra = p.noRepeatZone ? ` · ${t('detail.rule')}` : '';
    return t('catalog.metaTime', { sec: p.durationSec, zones: zonesSummary(p.allowedZones) }) + extra;
  }
  const base = { steps: p.steps.length, shots: totalShots(p), max: maxScore(p) };
  return p.timeLimitSec
    ? t('catalog.metaChallengeTimed', { ...base, min: Math.round(p.timeLimitSec / 60) })
    : t('catalog.metaChallenge', base);
}

export function mmss(sec: number) {
  const s = Math.max(sec, 0);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
