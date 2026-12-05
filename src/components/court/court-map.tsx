import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Path, Rect } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { ZONE_CODES, ZONES, type ZoneCode } from '@/data/zones';
import { useTheme } from '@/theme/theme-provider';

export type ZoneState = 'default' | 'active' | 'done' | 'off';

type Props = {
  states?: Partial<Record<ZoneCode, ZoneState>>;
  /** Listede olmayan bölgelerin durumu. */
  fallback?: ZoneState;
  width?: number;
  /** HUD (kamera üstü) sürümü: koyu zemin, kapalı bölgeler soluk. */
  hud?: boolean;
  /** Hikâye kartı sürümü: zemin yok, beyaz çizgiler, yalnızca kapalı olmayan bölgeler görünür (fotoğraf üstü). */
  story?: boolean;
  /** Bölge seçimi (D5 özel challenge oluşturucu). */
  onZonePress?: (zone: ZoneCode) => void;
};

const W = 340;
const H = 210;
const MARKER = 24;

/** Figma: Components / Court Map + Zone Marker. Yarım saha krokisi, 11 bölge. */
export function CourtMap({ states = {}, fallback = 'default', width = W, hud = false, story = false, onZonePress }: Props) {
  const { colors } = useTheme();
  const s = width / W;

  const marker = (state: ZoneState) => {
    switch (state) {
      case 'active':
        return { bg: colors['brand/primary'], fg: colors['brand/primary-on'], border: undefined };
      case 'done':
        return { bg: colors['brand/secondary'], fg: colors['text/on-accent'], border: undefined };
      case 'off':
        return { bg: colors['surface/sunken'], fg: colors['text/disabled'], border: colors['border/subtle'] };
      default:
        return { bg: colors['surface/raised'], fg: colors['text/primary'], border: colors['border/subtle'] };
    }
  };

  const line = story ? 'rgba(255,255,255,0.9)' : '#94A3B8';
  const lineW = story ? 2.5 : 1.5;
  return (
    <View
      style={{
        width,
        height: H * s,
        backgroundColor: story ? 'transparent' : hud ? 'rgba(255,255,255,0.06)' : colors['surface/sunken'],
        borderRadius: 4,
        overflow: 'hidden',
      }}
      accessibilityRole="image">
      <Svg width={width} height={H * s} viewBox={`0 0 ${W} ${H}`} fill="none">
        <Path d="M40 0V70A126.5 126.5 0 0 0 300 70V0" stroke={line} strokeWidth={lineW} />
        <Rect x={122} y={0} width={96} height={120} stroke={line} strokeWidth={lineW} />
        <Path d="M122 120A48 48 0 0 0 218 120" stroke={line} strokeWidth={lineW} />
        <Path d="M150 14H190" stroke={line} strokeWidth={lineW} />
        <Ellipse cx={170} cy={28} rx={7} ry={7} stroke={colors['brand/primary']} strokeWidth={2} />
      </Svg>
      {ZONE_CODES.map((code) => {
        const z = ZONES[code];
        const state = states[code] ?? fallback;
        if (story && state === 'off') return null;
        const m = marker(state);
        const size = MARKER * s;
        return (
          <Pressable
            key={code}
            disabled={!onZonePress}
            onPress={() => onZonePress?.(code)}
            hitSlop={10}
            accessibilityRole={onZonePress ? 'button' : undefined}
            accessibilityState={onZonePress ? { selected: state === 'active' } : undefined}
            accessibilityLabel={`${z.name} ${z.range}`}
            style={[
              styles.marker,
              {
                left: z.x * s - size / 2,
                top: z.y * s - size / 2,
                width: size,
                height: size,
                backgroundColor: m.bg,
                borderColor: m.border ?? 'transparent',
                borderWidth: m.border ? 1.5 : 0,
                opacity: hud && state === 'off' ? 0.3 : 1,
              },
            ]}>
            <Text variant="label/xs" style={{ color: m.fg, letterSpacing: 0, fontSize: 11 * Math.max(s, 0.8) }}>
              {String(z.value)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  marker: { position: 'absolute', borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
