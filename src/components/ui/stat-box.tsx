import { View } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

import { Text } from './text';

/** Figma: Components / Stat Box. Satırda yan yana kullanılır (flex: 1). */
export function StatBox({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        gap: 2,
        padding: 12,
        backgroundColor: colors['surface/sunken'],
        borderWidth: 1,
        borderColor: colors['border/subtle'],
      }}>
      <Text variant="label/xs" color="text/tertiary">
        {label}
      </Text>
      <Text variant="numeric">{value}</Text>
    </View>
  );
}
