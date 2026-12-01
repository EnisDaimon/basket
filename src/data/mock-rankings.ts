// MOCK: Supabase bağlanana kadar tablo ve lig verisi (Figma C ekranlarındaki örnekler).
// TODO(supabase): best_scores / user_totals sorguları, leagues + league_members (docs/02 §5).

export type Scope = 'leagues' | 'city' | 'country';
export type Mode = 'challenge' | 'time';
export type Period = 'season' | 'allTime';

export type Entry = {
  rank: number;
  name: string;
  games: number;
  score: number;
  /** Önceki duruma göre sıra değişimi (+ yukarı, − aşağı). */
  change?: number;
  hidden?: boolean;
  me?: boolean;
  /** Profili açmak için (gerçek tablolar). Gizli oyuncuda ve sahte veride yok. */
  handle?: string;
  avatarPath?: string | null;
};

export const CITY_TABLE: Entry[] = [
  { rank: 1, name: 'Ece Y.', games: 38, score: 612 },
  { rank: 2, name: 'Gizli oyuncu', games: 41, score: 598, change: 1, hidden: true },
  { rank: 3, name: 'Kaan T.', games: 29, score: 571, change: -1 },
  { rank: 4, name: 'Mert K.', games: 33, score: 540, change: 2 },
  { rank: 5, name: 'Selin A.', games: 25, score: 522 },
  { rank: 6, name: 'Arda B.', games: 30, score: 517, change: -2 },
  { rank: 7, name: 'Zeynep D.', games: 22, score: 503, change: 4 },
  { rank: 8, name: 'Bora E.', games: 19, score: 488, change: -1 },
  { rank: 9, name: 'Can Ö.', games: 21, score: 470 },
  { rank: 10, name: 'Deniz K.', games: 17, score: 455, change: 1 },
];

export const COUNTRY_TABLE: Entry[] = [
  { rank: 1, name: 'Burak S.', games: 64, score: 1288 },
  { rank: 2, name: 'Gizli oyuncu', games: 58, score: 1240, hidden: true },
  { rank: 3, name: 'Ece Y.', games: 38, score: 1181, change: 3 },
  { rank: 4, name: 'Onur T.', games: 47, score: 1102, change: -1 },
  { rank: 5, name: 'Melis A.', games: 40, score: 1077 },
  { rank: 6, name: 'Kaan T.', games: 29, score: 1043, change: -2 },
];

export const ME_CITY: Entry = { rank: 34, name: 'Deniz (sen)', games: 14, score: 312, change: 5, me: true };
export const ME_COUNTRY: Entry = { rank: 1204, name: 'Deniz (sen)', games: 14, score: 312, change: 37, me: true };
export const CITY_PLAYERS = 2140;

export type League = {
  id: string;
  name: string;
  members: number;
  owner: string;
  ownedByMe: boolean;
  myRank: number;
  inviteCode: string;
};

export const LEAGUES: League[] = [
  { id: 'cumartesi-ekibi', name: 'Cumartesi Ekibi', members: 12, owner: 'sen', ownedByMe: true, myRank: 3, inviteCode: 'K7X2QF' },
  { id: 'okul-takimi', name: 'Okul Takımı', members: 24, owner: 'Can', ownedByMe: false, myRank: 11, inviteCode: 'P4M8ZT' },
  { id: 'mahalle-sahasi', name: 'Mahalle Sahası', members: 8, owner: 'Ece', ownedByMe: false, myRank: 1, inviteCode: 'R2D9KW' },
];

export const LEAGUE_TABLE: Entry[] = [
  { rank: 1, name: 'Mert K.', games: 33, score: 540 },
  { rank: 2, name: 'Ece Y.', games: 18, score: 402, change: 1 },
  { rank: 3, name: 'Deniz (sen)', games: 14, score: 312, change: 2, me: true },
  { rank: 4, name: 'Can Ö.', games: 16, score: 298, change: -2 },
  { rank: 5, name: 'Selin A.', games: 11, score: 244 },
  { rank: 6, name: 'Arda B.', games: 9, score: 201, change: -1 },
  { rank: 7, name: 'Bora E.', games: 7, score: 176 },
];

export type Member = { name: string; handle: string; role?: 'owner' };

export const LEAGUE_MEMBERS: Member[] = [
  { name: 'Deniz (sen)', handle: '@deniz.atar', role: 'owner' },
  { name: 'Mert K.', handle: '@mert.k' },
  { name: 'Ece Y.', handle: '@ece' },
  { name: 'Can Ö.', handle: '@can.o' },
];

export const PENDING_INVITES = [
  { name: 'Selin A.', meta: 1 },
  { name: 'Bora E.', meta: 3 },
];

export const FRIENDS = [
  { name: 'Selin A.', handle: '@selin.a', invited: false },
  { name: 'Bora E.', handle: '@bora', invited: true },
  { name: 'Zeynep D.', handle: '@zeynep', invited: false },
];

export const LEAGUE_MAX_MEMBERS = 50;

/** C7 davet önizlemesi. "DOLU50" kodu dolu lig halini gösterir. */
export function previewInvite(code: string) {
  const full = code.toUpperCase() === 'DOLU50';
  return { name: 'Cumartesi Ekibi', owner: 'Mert K.', members: full ? 50 : 12, full };
}

