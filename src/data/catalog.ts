import { MIDS, THREES, ZONE_CODES, ZONES, type ZoneCode } from './zones';

// Hazır katalog (docs/07 §4). Kural değişirse yeni challenge oluşturulur (surum).

export type Difficulty = 'KOLAY' | 'ORTA' | 'ZOR';
export type Step = { zone: ZoneCode; shots: number };

export type Challenge = {
  id: string;
  type: 'CHALLENGE';
  name: string;
  description: string;
  difficulty: Difficulty;
  steps: Step[];
  timeLimitSec?: number;
};

export type TimeAttack = {
  id: string;
  type: 'ZAMANA_KARSI';
  name: string;
  description: string;
  difficulty: Difficulty;
  durationSec: number;
  allowedZones: ZoneCode[];
  noRepeatZone?: boolean;
};

export type Playable = Challenge | TimeAttack;

const each = (zones: ZoneCode[], shots: number): Step[] => zones.map((zone) => ({ zone, shots }));
const LEFT_TO_RIGHT_MIDS = MIDS;
const LEFT_TO_RIGHT_THREES = THREES;

export const CHALLENGES: Challenge[] = [
  { id: 'serbest-atis-10', type: 'CHALLENGE', name: 'Serbest Atış 10', description: 'Serbest atış çizgisinden 10 şut.', difficulty: 'KOLAY', steps: [{ zone: 'SERBEST', shots: 10 }] },
  { id: 'kanat-isinma', type: 'CHALLENGE', name: 'Kanat Isınma', description: 'Sağ kanat 5 + sol kanat 5 orta mesafe.', difficulty: 'KOLAY', steps: [{ zone: 'SAG_KANAT_2', shots: 5 }, { zone: 'SOL_KANAT_2', shots: 5 }] },
  { id: 'bes-nokta', type: 'CHALLENGE', name: 'Beş Nokta', description: '5 orta mesafe noktası, soldan sağa, her birinden 2 şut.', difficulty: 'KOLAY', steps: each(LEFT_TO_RIGHT_MIDS, 2) },
  { id: 'dort-durak', type: 'CHALLENGE', name: 'Dört Durak', description: 'Sağ kanat, sol kanat ve tepe üçlük, araya serbest atış.', difficulty: 'ORTA', steps: [{ zone: 'SAG_KANAT_3', shots: 3 }, { zone: 'SOL_KANAT_3', shots: 3 }, { zone: 'SERBEST', shots: 3 }, { zone: 'TEPE_3', shots: 3 }] },
  { id: 'kose-uzmani', type: 'CHALLENGE', name: 'Köşe Uzmanı', description: 'Sol köşe 5 + sağ köşe 5 üçlük.', difficulty: 'ORTA', steps: [{ zone: 'SOL_KOSE_3', shots: 5 }, { zone: 'SAG_KOSE_3', shots: 5 }] },
  { id: 'orta-mesafe-ustasi', type: 'CHALLENGE', name: 'Orta Mesafe Ustası', description: '5 orta mesafe noktası, soldan sağa, her birinden 4 şut.', difficulty: 'ORTA', steps: each(LEFT_TO_RIGHT_MIDS, 4) },
  { id: 'tepeden-seri', type: 'CHALLENGE', name: 'Tepeden Seri', description: 'Tepeden 10 üçlük.', difficulty: 'ORTA', steps: [{ zone: 'TEPE_3', shots: 10 }] },
  { id: 'dunya-turu', type: 'CHALLENGE', name: 'Dünya Turu', description: '5 üçlük noktası, soldan sağa, her birinden 2 şut.', difficulty: 'ZOR', steps: each(LEFT_TO_RIGHT_THREES, 2) },
  { id: 'baski-altinda', type: 'CHALLENGE', name: 'Baskı Altında', description: 'Serbest atış, tepe üçlük, yine serbest atış. Süre 3 dakika.', difficulty: 'ZOR', steps: [{ zone: 'SERBEST', shots: 5 }, { zone: 'TEPE_3', shots: 5 }, { zone: 'SERBEST', shots: 5 }], timeLimitSec: 180 },
  {
    id: 'cift-mesafe',
    type: 'CHALLENGE',
    name: 'Çift Mesafe',
    description: 'Her noktada soldan sağa: önce orta mesafe, sonra üçlük.',
    difficulty: 'ZOR',
    steps: LEFT_TO_RIGHT_MIDS.flatMap((mid, i) => [{ zone: mid, shots: 2 }, { zone: LEFT_TO_RIGHT_THREES[i] as ZoneCode, shots: 2 }]),
  },
];

export const TIME_ATTACKS: TimeAttack[] = [
  { id: 'serbest-atis-dakikasi', type: 'ZAMANA_KARSI', name: 'Serbest Atış Dakikası', description: '60 saniyede serbest atış çizgisinden olabildiğince çok basket.', difficulty: 'KOLAY', durationSec: 60, allowedZones: ['SERBEST'] },
  { id: 'orta-mesafe-sprint', type: 'ZAMANA_KARSI', name: 'Orta Mesafe Sprint', description: '60 saniye, 5 orta mesafe bölgesi.', difficulty: 'KOLAY', durationSec: 60, allowedZones: MIDS },
  { id: 'acik-saha', type: 'ZAMANA_KARSI', name: 'Açık Saha', description: '60 saniye, bütün bölgeler.', difficulty: 'ORTA', durationSec: 60, allowedZones: ZONE_CODES },
  { id: 'ucluk-yagmuru', type: 'ZAMANA_KARSI', name: 'Üçlük Yağmuru', description: '60 saniye, 5 üçlük bölgesi.', difficulty: 'ORTA', durationSec: 60, allowedZones: THREES },
  { id: 'iki-dakika-karisik', type: 'ZAMANA_KARSI', name: 'İki Dakika Karışık', description: '120 saniye, bütün bölgeler. Aynı bölgeden art arda atılan şut sayılmaz.', difficulty: 'ZOR', durationSec: 120, allowedZones: ZONE_CODES, noRepeatZone: true },
];

export const ALL_PLAYABLES: Playable[] = [...CHALLENGES, ...TIME_ATTACKS];

export function findPlayable(id: string) {
  return ALL_PLAYABLES.find((p) => p.id === id);
}

export function totalShots(c: Challenge) {
  return c.steps.reduce((n, s) => n + s.shots, 0);
}

export function maxScore(c: Challenge) {
  return c.steps.reduce((n, s) => n + s.shots * ZONES[s.zone].value, 0);
}
