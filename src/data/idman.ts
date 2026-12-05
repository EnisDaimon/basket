import type { IconName } from '@/components/icon/icon';

// İdman sekmesinin içeriği: Şut, Dribbling, Dayanıklılık.
// TODO(içerik): videolar YouTube bağlantısı olarak eklenecek; listeler şimdilik boş.
// Örnek kayıt: { id: 'crossover', title: 'Crossover', description: 'Önden el değiştirme.', uri: 'https://www.youtube.com/watch?v=...' }

export type IdmanTab = 'shoot' | 'dribbling' | 'conditioning';

export type IdmanVideo = {
  id: string;
  title: string;
  description: string;
  /** YouTube bağlantısı. */
  uri?: string;
  durationSec?: number;
};

export type IdmanGame = {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  /** Mevcut oyun motorunda oynanan karşılık (data/catalog.ts). */
  playableId?: string;
  /** Kendi ekranı olan İdman oyunu (kişisel rekor, sıralamaya girmez). */
  route?: '/drill/step-back';
};

export type VideoGroup = { id: string; title: string; icon: IconName; videos: IdmanVideo[] };

export const IDMAN_TABS: IdmanTab[] = ['shoot', 'dribbling', 'conditioning'];

/** Şut › Geliştirici oyunlar: tek başına oynanan şut oyunları. */
export const SHOOT_GAMES: IdmanGame[] = [
  {
    id: 'yildiz',
    title: 'Yıldız oyunu',
    description: '10 nokta, soldan sağa: önce orta mesafe, sonra üçlük.',
    icon: 'star',
    playableId: 'cift-mesafe',
  },
  {
    id: 'bir-adim-geri',
    title: 'Bir adım geri',
    description: 'Turnikeden üçlüğe, sonra geri turnikeye: her basketten sonra bir adım.',
    icon: 'step-back',
    route: '/drill/step-back',
  },
  {
    id: 'dunya-turu',
    title: 'Dünya turu',
    description: 'Potanın çevresindeki noktalardan sırayla şut.',
    icon: 'globe',
    playableId: 'dunya-turu',
  },
  {
    id: '60-saniye',
    title: '60 saniye',
    description: 'Bir dakikada olabildiğince çok basket.',
    icon: 'timer',
    playableId: 'acik-saha',
  },
];

/** Şut › Doğru şut formu videoları. */
export const SHOOT_FORM_VIDEOS: VideoGroup = { id: 'shoot-form', title: 'Doğru şut formu', icon: 'basketball', videos: [] };

/** Dribbling: yalnızca drill videoları. */
export const DRIBBLING_VIDEOS: VideoGroup = { id: 'dribbling', title: 'Dribbling drilleri', icon: 'basketball', videos: [] };

/** Dayanıklılık: zıplama, patlayıcı güç, çeviklik. */
export const CONDITIONING_GROUPS: VideoGroup[] = [
  { id: 'jump', title: 'Zıplama', icon: 'jump', videos: [] },
  { id: 'power', title: 'Patlayıcı güç', icon: 'flash', videos: [] },
  { id: 'agility', title: 'Çeviklik', icon: 'speed', videos: [] },
];
