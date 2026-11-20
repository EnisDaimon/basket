import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

import { Text } from './text';

/** Figma: Components / Stepper (+/−). Sınırdaki taraf pasif. */
export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  const { colors } = useTheme();
  const btn = (icon: 'minus' | 'add', disabled: boolean, next: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${icon === 'add' ? '+' : '−'}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onChange(next)}
      style={styles.btn}>
      <Icon name={icon} size={20} color={disabled ? 'text/disabled' : 'text/primary'} />
    </Pressable>
  );
  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value }}
      style={[styles.wrap, { backgroundColor: colors['surface/raised'], borderColor: colors['border/subtle'] }]}>
      {btn('minus', value <= min, value - 1)}
      <View style={[styles.value, { borderColor: colors['border/subtle'] }]}>
        <Text variant="numeric" style={styles.num}>
          {String(value)}
        </Text>
      </View>
      {btn('add', value >= max, value + 1)}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  value: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1, borderRightWidth: 1 },
  num: { fontSize: 18 },
});
