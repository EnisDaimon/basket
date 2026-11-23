import type { Difficulty, Playable } from '@/data/catalog';
import { ZONES } from '@/data/zones';

/**
 * docs/07 §6 otomatik zorluk (sunucudaki auto_difficulty ile aynı kural; asıl değer sunucudan gelir).
 * Kolay: orta mesafe ve serbest atış ağırlıklı, en fazla 10 şut. Orta: üçlük içeren ya da 10 şuttan uzun.
 * Zor: ağırlıklı olarak üçlük, süre baskısı ya da 15 şuttan fazla.
 */
export function autoDifficulty(p: Playable): Difficulty {
  if (p.type === 'CHALLENGE') {
    const total = p.steps.reduce((n, s) => n + s.shots, 0);
    const threes = p.steps.reduce((n, s) => n + (ZONES[s.zone].value === 3 ? s.shots : 0), 0);
    if (threes * 2 > total || p.timeLimitSec || total > 15) return 'ZOR';
    if (threes > 0 || total > 10) return 'ORTA';
    return 'KOLAY';
  }
  const n3 = p.allowedZones.filter((z) => ZONES[z].value === 3).length;
  if (n3 * 2 > p.allowedZones.length || p.noRepeatZone) return 'ZOR';
  if (n3 > 0 || p.durationSec >= 90) return 'ORTA';
  return 'KOLAY';
}
