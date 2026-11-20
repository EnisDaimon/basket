import type { ZoneCode } from './zones';

// MOCK: Supabase bağlanana kadar profil, arkadaş ve geçmiş verisi (Figma E ekranları).
// TODO(supabase): profiles, friendships, attempts, season_badges (docs/02 §5).

export type Medal = 'gold' | 'silver' | 'bronze';
export type Badge = { medal: Medal; season: string; rank: number; scope: string };

export type PlayerProfile = {
  handle: string;
  name: string;
  city: string;
  cityRank?: number;
  private: boolean;
  isFriend: boolean;
  totals: { challenge: number; time: number; games: number };
  badges: Badge[];
  bests: { id: string; best: string; attempts: number }[];
};

export const ME: PlayerProfile = {
  handle: 'deniz.atar',
  name: 'Deniz Atar',
  city: 'Ankara',
  cityRank: 34,
  private: false,
  isFriend: false,
  totals: { challenge: 312, time: 186, games: 47 },
  // TODO(karar): Sezon rozeti hangi tablonun ilk 3'üne verilir? (PRD 6.8 belirtmiyor.) Şimdilik "Lig".
  badges: [
    { medal: 'gold', season: 'Ekim 2026', rank: 1, scope: 'Lig' },
    { medal: 'silver', season: 'Eylül 2026', rank: 2, scope: 'Lig' },
    { medal: 'bronze', season: 'Ağustos 2026', rank: 3, scope: 'Lig' },
  ],
  bests: [
    { id: 'dort-durak', best: '24/30', attempts: 9 },
    { id: 'kose-uzmani', best: '21/30', attempts: 7 },
    { id: 'serbest-atis-10', best: '8/10', attempts: 12 },
  ],
};

export const PLAYERS: Record<string, PlayerProfile> = {
  'mert.k': {
    handle: 'mert.k',
    name: 'Mert K.',
    city: 'Ankara',
    cityRank: 4,
    private: false,
    isFriend: false,
    totals: { challenge: 540, time: 402, games: 88 },
    badges: ME.badges,
    bests: [
      { id: 'dunya-turu', best: '27/30', attempts: 21 },
      { id: 'kose-uzmani', best: '24/30', attempts: 14 },
    ],
  },
  ece: { handle: 'ece', name: 'Ece Y.', city: 'Ankara', private: true, isFriend: false, totals: { challenge: 0, time: 0, games: 0 }, badges: [], bests: [] },
};

const KNOWN = [{ name: 'Can Ö.', handle: 'can.o' }, { name: 'Burak S.', handle: 'burak' }, { name: 'Zeynep T.', handle: 'zeynep.t' }, { name: 'Emre D.', handle: 'emre' }, { name: 'Selin A.', handle: 'selin.a' }, { name: 'Kaan T.', handle: 'kaan' }, { name: 'Bora E.', handle: 'bora' }, { name: 'Mert Y.', handle: 'merty' }];

/** MOCK: tanımlı olmayan oyuncular için açık, sade profil. */
export function findPlayer(handle: string): PlayerProfile | undefined {
  if (PLAYERS[handle]) return PLAYERS[handle];
  const k = KNOWN.find((p) => p.handle === handle);
  if (!k) return undefined;
  return { handle, name: k.name, city: 'Ankara', private: false, isFriend: false, totals: { challenge: 128, time: 96, games: 21 }, badges: [], bests: [{ id: 'serbest-atis-10', best: '7/10', attempts: 5 }] };
}

export type HistoryItem = { attemptId: string; playableId: string; when: string; day: string; score: string; label: string; success: boolean; training?: boolean };

export const HISTORY: HistoryItem[] = [
  { attemptId: 'a1', playableId: 'kose-uzmani', day: 'Bugün', when: '18:42 · Yeni rekor', score: '24/30', label: '%80 İsabet', success: true },
  { attemptId: 'a2', playableId: 'dort-durak', day: 'Dün', when: '20:15 · Orta mesafe', score: '24/30', label: '%80 İsabet', success: true },
  { attemptId: 'a3', playableId: 'ucluk-yagmuru', day: 'Dün', when: '19:50 · Çevre şut', score: '27 puan', label: 'En iyi seri 6', success: false },
  { attemptId: 'a4', playableId: 'serbest-atis-10', day: '17 Kasım', when: 'Antrenman · Tablolara girmedi', score: '8/10', label: '%80 Form', success: false, training: true },
  { attemptId: 'a5', playableId: 'kose-uzmani', day: '17 Kasım', when: '18:05', score: '18/30', label: '%60 İsabet', success: false },
];

export type Shot = { index?: number; zone: ZoneCode; result: 'make' | 'miss' | 'invalid'; points: number };

/** E3 · Deneme detayı: Köşe Uzmanı 24/30 (8 basket, 1 sayılmadı). */
export const ATTEMPT_SHOTS: Shot[] = [
  { index: 1, zone: 'SOL_KOSE_3', result: 'make', points: 3 },
  { index: 2, zone: 'SOL_KOSE_3', result: 'make', points: 3 },
  { index: 3, zone: 'SOL_KOSE_3', result: 'miss', points: 0 },
  { zone: 'SOL_KOSE_3', result: 'invalid', points: 0 },
  { index: 4, zone: 'SOL_KOSE_3', result: 'make', points: 3 },
  { index: 5, zone: 'SOL_KOSE_3', result: 'make', points: 3 },
  { index: 6, zone: 'SAG_KOSE_3', result: 'make', points: 3 },
  { index: 7, zone: 'SAG_KOSE_3', result: 'miss', points: 0 },
  { index: 8, zone: 'SAG_KOSE_3', result: 'make', points: 3 },
  { index: 9, zone: 'SAG_KOSE_3', result: 'make', points: 3 },
  { index: 10, zone: 'SAG_KOSE_3', result: 'make', points: 3 },
];

export const FRIENDS_LIST = [
  { name: 'Can Ö.', handle: 'can.o' },
  { name: 'Burak S.', handle: 'burak' },
  { name: 'Zeynep T.', handle: 'zeynep.t' },
  { name: 'Emre D.', handle: 'emre' },
];

export const FRIEND_COUNT = 18;

export const REQUESTS = [
  { name: 'Selin A.', handle: 'selin.a', meta: '2 gün önce' },
  { name: 'Kaan T.', handle: 'kaan', meta: 'QR ile' },
];

export const SENT_REQUESTS = [{ name: 'Bora E.', handle: 'bora' }];

/** Kullanıcı adıyla arama. Gizli profiller sonuçlarda çıkmaz (docs/08 §6). */
export const SEARCHABLE = [
  { name: 'Mert K.', handle: 'mert.k', city: 'Ankara', private: false },
  { name: 'Mert Y.', handle: 'merty', city: 'İzmir', private: false },
  { name: 'Ece Y.', handle: 'ece', city: 'Ankara', private: true },
];

export const MY_INVITE_CODE = 'D3N1Z7';

/** Şehir 30 günde bir değişebilir (PRD 6.8). MOCK: son değişiklik 12 Kasım 2026. */
export const CITY_CHANGED_AT = new Date(2026, 10, 12);

export const SUBSCRIPTION = { plan: 'yearly' as const, renewsAt: new Date(2027, 10, 19), store: 'App Store' };

export const INVITE_LINK = `https://basket.app/i/${MY_INVITE_CODE}`;
