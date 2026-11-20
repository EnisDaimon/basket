// Figma "Color" ve "Dimension" değişken koleksiyonlarından alındı.
// Değer değişirse önce Figma'yı, sonra bu dosyayı güncelle (docs/04-tasarim.md §2, §4, §5).

export const palette = {
  light: {
    'brand/primary': '#FF5A1F',
    'brand/primary-on': '#FFFFFF',
    'brand/primary-subtle': '#FFF7ED',
    'brand/secondary': '#84CC16',
    'brand/secondary-border': '#65A30D',
    'surface/base': '#F4F4F8',
    'surface/raised': '#FFFFFF',
    'surface/sunken': '#F1F5F9',
    'surface/inverse': '#111118',
    'surface/hud': '#0B0B0FB8',
    'text/primary': '#0F172A',
    'text/secondary': '#475569',
    'text/tertiary': '#64748B',
    'text/disabled': '#CBD5E1',
    'text/inverse': '#FFFFFF',
    'text/on-accent': '#0F172A',
    'border/subtle': '#E2E8F0',
    'state/success': '#3F6212',
    'game/make': '#C6FF3D',
    'game/miss': '#94A3B8',
    'game/invalid': '#FF5A1F',
    'rank/gold': '#F5B301',
    'rank/silver': '#A8B3C2',
    'rank/bronze': '#C9773B',
    'rank/me': '#FFF7ED',
  },
  dark: {
    'brand/primary': '#FF5A1F',
    'brand/primary-on': '#FFFFFF',
    'brand/primary-subtle': '#2A160E',
    'brand/secondary': '#C6FF3D',
    'brand/secondary-border': '#A3E635',
    'surface/base': '#0B0B0F',
    'surface/raised': '#17171F',
    'surface/sunken': '#202029',
    'surface/inverse': '#E4E4E7',
    'surface/hud': '#0B0B0FB8',
    'text/primary': '#FAFAFA',
    'text/secondary': '#A1A1AA',
    'text/tertiary': '#8B8B95',
    'text/disabled': '#3F3F46',
    'text/inverse': '#0B0B0F',
    'text/on-accent': '#0F172A',
    'border/subtle': '#2A2A35',
    'state/success': '#C6FF3D',
    'game/make': '#C6FF3D',
    'game/miss': '#94A3B8',
    'game/invalid': '#FF5A1F',
    'rank/gold': '#F5B301',
    'rank/silver': '#A8B3C2',
    'rank/bronze': '#C9773B',
    'rank/me': '#2A160E',
  },
} as const;

export type ColorToken = keyof (typeof palette)['light'];
export type ColorScheme = keyof typeof palette;
export type Colors = Record<ColorToken, string>;

/** 4 pt temel birim. */
export const spacing = {
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  20: 20,
  24: 24,
  32: 32,
  40: 40,
  48: 48,
  64: 64,
} as const;

export const radius = {
  s: 0,
  m: 4,
  l: 8,
  full: 999,
} as const;

/** React Native `boxShadow` (New Architecture). */
export const elevation = {
  0: undefined,
  1: '0px 1px 2px rgba(15, 23, 41, 0.06)',
  2: '0px 4px 14px rgba(255, 89, 31, 0.3)',
} as const;

/** Ekran kenar boşluğu ve temel ölçüler. */
export const layout = {
  screenGutter: 16,
  minTouchTarget: 44,
} as const;
