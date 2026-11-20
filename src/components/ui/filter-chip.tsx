import { Pressable } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

import { Text } from './text';

/** Figma: Components / Filter Chip. */
export function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        height: 36,
        paddingHorizontal: 14,
        justifyContent: 'center',
        backgroundColor: selected ? colors['text/primary'] : colors['surface/raised'],
        borderWidth: selected ? 0 : 1,
        borderColor: colors['border/subtle'],
      }}>
      <Text variant="label/s" color={selected ? 'text/inverse' : 'text/secondary'}>
        {label}
      </Text>
    </Pressable>
  );
}
