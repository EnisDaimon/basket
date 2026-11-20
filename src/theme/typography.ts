import type { TextStyle } from 'react-native';

// Figma metin stilleri (docs/04-tasarim.md §3). Harf aralığı Figma'da yüzde,
// burada pt'ye çevrildi: fontSize * yüzde / 100.

export const fonts = {
  barlowSemiBold: 'BarlowCondensed_600SemiBold',
  barlowBold: 'BarlowCondensed_700Bold',
  barlowExtraBold: 'BarlowCondensed_800ExtraBold',
  groteskRegular: 'SpaceGrotesk_400Regular',
  groteskBold: 'SpaceGrotesk_700Bold',
} as const;

type Variant = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacingPercent: number;
  /** Büyük harf dönüşümü Türkçe kurallarıyla yapılır (Text bileşeni). */
  uppercase: boolean;
  /** Tabular (eşit genişlikli) rakamlar. */
  tabular?: boolean;
};

const v = (
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
  letterSpacingPercent: number,
  uppercase: boolean,
  tabular = false,
): Variant => ({ fontFamily, fontSize, lineHeight, letterSpacingPercent, uppercase, tabular });

export const textVariants = {
  'hud/score': v(fonts.barlowExtraBold, 104, 104, 0, false, true),
  'hud/label': v(fonts.barlowBold, 32, 36, 2, true),
  display: v(fonts.barlowExtraBold, 44, 48, 2.5, true),
  'title/l': v(fonts.barlowBold, 28, 32, 5, true),
  'title/m': v(fonts.barlowBold, 22, 26, 2.5, true),
  'title/s': v(fonts.groteskBold, 18, 24, -1, false),
  'body/l': v(fonts.groteskBold, 16, 20, 0, false),
  'body/m': v(fonts.groteskRegular, 15, 20, 0, false),
  'body/s': v(fonts.groteskRegular, 12, 16, 0, false),
  'label/m': v(fonts.barlowBold, 15, 18, 5, true),
  'label/s': v(fonts.barlowBold, 13, 16, 5, true),
  'label/xs': v(fonts.barlowSemiBold, 11, 14, 10, true),
  numeric: v(fonts.barlowBold, 22, 26, 4, false, true),
} as const satisfies Record<string, Variant>;

export type TextVariant = keyof typeof textVariants;

export function textStyle(variant: TextVariant): TextStyle {
  const s: Variant = textVariants[variant];
  return {
    fontFamily: s.fontFamily,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    letterSpacing: (s.fontSize * s.letterSpacingPercent) / 100,
    fontVariant: s.tabular ? ['tabular-nums'] : undefined,
  };
}
