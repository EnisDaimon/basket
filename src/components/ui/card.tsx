import type { ReactNode } from 'react';
import { Pressable, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/theme-provider';
import { elevation } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** radius/m + elevation/1 (kartlar) ya da düz satır (radius/s, gölgesiz). */
  kind?: 'card' | 'row';
  style?: StyleProp<ViewStyle>;
  onLayout?: (e: LayoutChangeEvent) => void;
};

/** Yüzey kutusu: surface/raised + border/subtle. Figma'daki kart ve satırların ortak tabanı. */
export function Card({ children, onPress, accessibilityLabel, kind = 'card', style, onLayout }: Props) {
  const { colors } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors['surface/raised'],
    borderWidth: 1,
    borderColor: colors['border/subtle'],
    borderRadius: kind === 'card' ? 4 : 0,
    boxShadow: kind === 'card' ? elevation[1] : undefined,
  };
  if (!onPress) return (
      <View style={[base, style]} onLayout={onLayout}>
        {children}
      </View>
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLayout={onLayout}
      style={({ pressed }) => [base, style, pressed && { backgroundColor: colors['surface/sunken'] }]}>
      {children}
    </Pressable>
  );
}
