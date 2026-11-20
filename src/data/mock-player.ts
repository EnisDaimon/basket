// MOCK: Supabase bağlanana kadar oyuncu verisi. Figma'daki örnek değerlerle aynı.
// TODO(supabase): best_scores, user_totals, attempts tablolarından gelecek (docs/02 §5).

export const MOCK_BEST: Record<string, string> = {
  'serbest-atis-10': '8/10',
  'dort-durak': '24/30',
  'kose-uzmani': '21/30',
  'ucluk-yagmuru': '27 puan',
};

export const MOCK_ATTEMPTS: Record<string, number> = { 'kose-uzmani': 7 };

export const MOCK_RANKS = { city: '#34', country: '#1.204', league: '#3' };

export const MOCK_PLAYER = {
  displayName: 'Deniz',
  city: 'Ankara',
  cityRank: 34,
  level: '#07',
  season: 'Kasım sezonu',
  daysLeft: 11,
  league: 'A-Lig',
};

export const FEATURED_ID = 'kose-uzmani';

export type RecentSession = { id: string; title: string; meta: string; score: string; label: string; success: boolean; icon: 'target' | 'flame' | 'run' };

export const MOCK_RECENT: RecentSession[] = [
  { id: 'dort-durak', title: 'Dört Durak', meta: 'Dün · Orta Mesafe', score: '24/30', label: '%80 İsabet', success: true, icon: 'target' },
  { id: 'ucluk-yagmuru', title: 'Üçlük Yağmuru', meta: '2 gün önce · Çevre Şut', score: '27 puan', label: 'En iyi seri 6', success: false, icon: 'flame' },
  { id: 'serbest-atis-10', title: 'Serbest Atış 10', meta: '3 gün önce · Temel Form', score: '8/10', label: '%80 Form', success: true, icon: 'run' },
];

export const MOCK_DUEL_INVITE = { from: 'Mert', challengeId: 'dunya-turu', daysLeft: 6 };
