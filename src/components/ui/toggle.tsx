import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

import { Card } from './card';
import { Text } from './text';

/** Figma: Components / Toggle + satır. Dokunma alanı satırın tamamı. */
export function ToggleRow({ label, description, value, onChange }: { label: string; description?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <Card kind="row">
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={label} onPress={() => onChange(!value)} style={styles.row}>
        <View style={styles.text}>
          <Text variant="body/l">{label}</Text>
          {description ? (
            <Text variant="body/s" color="text/tertiary">
              {description}
            </Text>
          ) : null}
        </View>
        <View
          style={[
            styles.track,
            { backgroundColor: value ? colors['brand/primary'] : colors['surface/sunken'], borderColor: colors['border/subtle'], borderWidth: value ? 0 : 1, alignItems: value ? 'flex-end' : 'flex-start' },
          ]}>
          <View style={styles.knob} />
        </View>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, minHeight: 56 },
  text: { flex: 1, gap: 2 },
  track: { width: 48, height: 28, borderRadius: 999, paddingHorizontal: 3, justifyContent: 'center' },
  knob: { width: 22, height: 22, borderRadius: 999, backgroundColor: '#FFFFFF', boxShadow: '0px 1px 2px rgba(0,0,0,0.2)' },
});
