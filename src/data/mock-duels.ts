// MOCK: Supabase bağlanana kadar düello verisi (Figma D ekranlarındaki örnekler).
// TODO(supabase): duels + duel_participants, Realtime ile anlık en iyi skorlar (docs/02 §5).

export type ParticipantStatus = 'sender' | 'accepted' | 'waiting' | 'notPlayed';

export type Participant = { name: string; handle?: string; best?: string; attempts: number; status: ParticipantStatus; me?: boolean };

export type Duel = {
  id: string;
  playableId: string;
  from: string;
  state: 'incoming' | 'active' | 'finished';
  daysLeft?: number;
  hoursLeft?: number;
  finishedDaysAgo?: number;
  myRank?: number;
  myBest?: string;
  winner?: string;
  participants: Participant[];
  /** Gerçek modda listede katılımcı ayrıntısı yok, yalnızca sayısı (D1). */
  participantCount?: number;
  won?: boolean;
};

export const DUELS: Duel[] = [
  {
    id: 'd1',
    playableId: 'dunya-turu',
    from: 'Mert K.',
    state: 'incoming',
    daysLeft: 6,
    participants: [
      { name: 'Mert K.', attempts: 2, status: 'sender' },
      { name: 'Ece Y.', attempts: 0, status: 'accepted' },
      { name: 'Can Ö.', attempts: 0, status: 'waiting' },
      { name: 'Deniz (sen)', attempts: 0, status: 'waiting', me: true },
    ],
  },
  {
    id: 'd2',
    playableId: 'ucluk-yagmuru',
    from: 'Selin A.',
    state: 'incoming',
    daysLeft: 3,
    participants: [
      { name: 'Selin A.', attempts: 1, status: 'sender' },
      { name: 'Deniz (sen)', attempts: 0, status: 'waiting', me: true },
    ],
  },
  {
    id: 'd3',
    playableId: 'kose-uzmani',
    from: 'Mert K.',
    state: 'active',
    daysLeft: 5,
    hoursLeft: 4,
    myRank: 2,
    myBest: '21/30',
    participants: [
      { name: 'Mert K.', best: '24/30', attempts: 5, status: 'sender' },
      { name: 'Deniz (sen)', best: '21/30', attempts: 3, status: 'accepted', me: true },
      { name: 'Can Ö.', attempts: 0, status: 'accepted' },
    ],
  },
  {
    id: 'd4',
    playableId: 'acik-saha',
    from: 'Deniz (sen)',
    state: 'active',
    daysLeft: 1,
    myRank: 1,
    myBest: '34 puan',
    participants: [
      { name: 'Deniz (sen)', best: '34 puan', attempts: 4, status: 'sender', me: true },
      { name: 'Ece Y.', best: '29 puan', attempts: 2, status: 'accepted' },
      { name: 'Kaan T.', best: '22 puan', attempts: 1, status: 'accepted' },
      { name: 'Bora E.', attempts: 0, status: 'accepted' },
      { name: 'Selin A.', attempts: 0, status: 'accepted' },
    ],
  },
  {
    id: 'd5',
    playableId: 'kose-uzmani',
    from: 'Mert K.',
    state: 'finished',
    finishedDaysAgo: 2,
    myRank: 2,
    winner: 'Mert K.',
    participants: [
      { name: 'Mert K.', best: '24/30', attempts: 7, status: 'sender' },
      { name: 'Deniz (sen)', best: '21/30', attempts: 5, status: 'accepted', me: true },
      { name: 'Ece Y.', best: '18/30', attempts: 2, status: 'accepted' },
      { name: 'Can Ö.', attempts: 0, status: 'notPlayed' },
    ],
  },
];

export const DUEL_FRIENDS = [
  { name: 'Mert K.', handle: '@mert.k' },
  { name: 'Ece Y.', handle: '@ece' },
  { name: 'Can Ö.', handle: '@can.o' },
  { name: 'Selin A.', handle: '@selin.a' },
  { name: 'Bora E.', handle: '@bora' },
  { name: 'Kaan T.', handle: '@kaan' },
];

export const MAX_DUEL_FRIENDS = 10;
export const DUEL_DAYS = 7;
