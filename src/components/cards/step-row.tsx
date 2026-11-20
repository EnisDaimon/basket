import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';

/** Figma: Components / Step Row (B4 adımları). */
export function StepRow({ index, zone, meta, shots }: { index: number; zone: string; meta: string; shots?: number }) {
  const { colors } = useTheme();
  return (
    <Card kind="row" style={styles.row}>
      <View style={[styles.index, { backgroundColor: colors['surface/sunken'], borderColor: colors['border/subtle'] }]}>
        <Text variant="label/s">{String(index)}</Text>
      </View>
      <View style={styles.text}>
        <Text variant="body/l">{zone}</Text>
        <Text variant="body/s" color="text/tertiary">
          {meta}
        </Text>
      </View>
      {shots != null ? <Text variant="numeric">{`×${shots}`}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16 },
  index: { width: 28, height: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
