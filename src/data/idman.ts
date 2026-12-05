import type { IconName } from '@/components/icon/icon';

// İdman sekmesinin içeriği: Şut, Dribbling, Dayanıklılık.
// TODO(içerik): videoların kaynağı henüz seçilmedi. `uri` boş olan video "Yakında" olarak gösterilir.

export type IdmanTab = 'shoot' | 'dribbling' | 'conditioning';

export type IdmanVideo = {
  id: string;
  title: string;
  description: string;
  /** Video adresi; kaynak seçilene kadar boş. */
  uri?: string;
  durationSec?: number;
};

export type IdmanGame = {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  /** Mevcut oyun motorunda oynanan karşılık (data/catalog.ts). Boşsa kuralları henüz netleşmedi. */
  playableId?: string;
};

export type VideoGroup = { id: string; title: string; icon: IconName; videos: IdmanVideo[] };

export const IDMAN_TABS: IdmanTab[] = ['shoot', 'dribbling', 'conditioning'];

/** Şut › Geliştirici oyunlar: tek başına oynanan şut oyunları. */
export const SHOOT_GAMES: IdmanGame[] = [
  {
    id: 'yildiz',
    title: 'Yıldız oyunu',
    description: 'Tek kişilik yıldız şut oyunu.',
    icon: 'star',
  },
  {
    id: 'bir-adim-geri',
    title: 'Bir adım geri',
    description: 'Her basketten sonra bir adım geri git.',
    icon: 'step-back',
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
export const SHOOT_FORM_VIDEOS: VideoGroup = {
  id: 'shoot-form',
  title: 'Doğru şut formu',
  icon: 'basketball',
  videos: [
    { id: 'form-ayak', title: 'Ayak ve diz duruşu', description: 'Omuz genişliğinde duruş, dizler hafif bükük.' },
    { id: 'form-el', title: 'Şut eli ve destek eli', description: 'Topun parmaklarda tutulması, destek elinin görevi.' },
    { id: 'form-dirsek', title: 'Dirsek hizası', description: 'Dirseğin potaya doğru hizalanması.' },
    { id: 'form-takip', title: 'Bitiriş ve takip', description: 'Bilek kırılması ve elin şuttan sonra havada kalması.' },
  ],
};

/** Dribbling: yalnızca drill videoları. */
export const DRIBBLING_VIDEOS: VideoGroup = {
  id: 'dribbling',
  title: 'Dribbling drilleri',
  icon: 'basketball',
  videos: [
    { id: 'drib-sabit', title: 'Sabit top sürme', description: 'Yerinde, sağ ve sol elle sert top sürme.' },
    { id: 'drib-crossover', title: 'Crossover', description: 'Önden el değiştirme.' },
    { id: 'drib-bacak-arasi', title: 'Bacak arası', description: 'Bacak arasından el değiştirme.' },
    { id: 'drib-arkadan', title: 'Arkadan dönme', description: 'Topu arkadan diğer ele geçirme.' },
    { id: 'drib-iki-top', title: 'İki top', description: 'Aynı anda iki topla sürme.' },
  ],
};

/** Dayanıklılık: zıplama, patlayıcı güç, çeviklik. */
export const CONDITIONING_GROUPS: VideoGroup[] = [
  {
    id: 'jump',
    title: 'Zıplama',
    icon: 'jump',
    videos: [
      { id: 'zip-ip', title: 'İp atlama', description: 'Ayak bileği gücü ve ritim.' },
      { id: 'zip-kutu', title: 'Kutu sıçrama', description: 'İki ayakla kutuya sıçrayıp yumuşak iniş.' },
    ],
  },
  {
    id: 'power',
    title: 'Patlayıcı güç',
    icon: 'flash',
    videos: [
      { id: 'guc-squat-jump', title: 'Squat sıçrama', description: 'Çömelmeden en yükseğe sıçrama.' },
      { id: 'guc-lunge', title: 'Sıçramalı lunge', description: 'Havada bacak değiştirerek lunge.' },
    ],
  },
  {
    id: 'agility',
    title: 'Çeviklik',
    icon: 'speed',
    videos: [
      { id: 'cev-merdiven', title: 'Çeviklik merdiveni', description: 'Hızlı ayak hareketleri.' },
      { id: 'cev-savunma', title: 'Savunma kayması', description: 'Yan yan kayarak yön değiştirme.' },
    ],
  },
];
