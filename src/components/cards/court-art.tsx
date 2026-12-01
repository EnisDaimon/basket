import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import type { IconName } from '@/components/icon/icon';
import type { ColorScheme } from '@/theme/tokens';

/**
 * Oyna'daki tanıtım kartı ve Saha rehberi başlığı için ışık koşulu görselleri.
 * Fotoğraf temadan bağımsız koyu/açık olduğundan yazı renkleri token değil, görsele göre sabit.
 */
export type CourtLight = 'night' | 'day';

export const courtArt: Record<CourtLight, { image: number; base: string; fade: string; eyebrow: string; text: string; icon: IconName }> = {
  night: { image: require('@/assets/images/promo-night.jpg'), base: '#111118', fade: '#121217', eyebrow: '#C6FF3D', text: '#FFFFFF', icon: 'moon' },
  day: { image: require('@/assets/images/promo-day.jpg'), base: '#EEF2F6', fade: '#F8FAFC', eyebrow: '#3F6212', text: '#0F172A', icon: 'sun' },
};

export const lightForScheme = (scheme: ColorScheme): CourtLight => (scheme === 'dark' ? 'night' : 'day');

/**
 * Fotoğraf + alttan koyulaşan okunurluk gradyanı (ebeveynin tamamını kaplar).
 * SVG'ye yüzde boyut verilince cihazda varsayılan boyuta düşüyordu: ölçülen boyut verilir.
 * Ölçüm ve görsel gelene kadar düz zemin görünür (yazı rengiyle her an kontrastlı).
 */
export function CourtBackdrop({ light }: { light: CourtLight }) {
  const art = courtArt[light];
  const [size, setSize] = useState<{ w: number; h: number }>();
  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: art.base }]}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      pointerEvents="none">
      <Image source={art.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={150} />
      {size ? (
        <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id="court-fade" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={art.fade} stopOpacity={0.85} />
              <Stop offset="1" stopColor={art.fade} stopOpacity={0.1} />
            </LinearGradient>
          </Defs>
          <Rect width={size.w} height={size.h} fill="url(#court-fade)" />
        </Svg>
      ) : null}
    </View>
  );
}
