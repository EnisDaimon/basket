import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

import { Text } from './text';

type Props = { title: string; actionLabel?: string; onAction?: () => void };

/** Figma: Components / Section Header. */
export function SectionHeader({ title, actionLabel, onAction }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.titleGroup}>
        <View style={[styles.accent, { backgroundColor: colors['brand/primary'] }]} />
        <Text variant="title/m" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={12} style={styles.action}>
          <Text variant="label/s">{actionLabel}</Text>
          <Icon name="chevron-right" size={14} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accent: { width: 6, height: 16 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44 },
});
