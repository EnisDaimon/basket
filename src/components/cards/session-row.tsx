import { StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/icon/icon';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Text } from '@/components/ui/text';

type Props = { title: string; meta: string; score: string; label: string; success?: boolean; icon: IconName; tone?: 'neutral' | 'brand'; onPress?: () => void };

/** Figma: Components / Session Row (son oynananlar). */
export function SessionRow({ title, meta, score, label, success = false, icon, tone = 'neutral', onPress }: Props) {
  return (
    <Card kind="row" onPress={onPress} accessibilityLabel={`${title}, ${meta}, ${score}`} style={styles.row}>
      <View style={styles.left}>
        <IconTile icon={icon} tone={tone} size={36} />
        <View style={styles.text}>
          <Text variant="body/l">{title}</Text>
          <Text variant="body/s" color="text/tertiary">
            {meta}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text variant="numeric" color={success ? 'state/success' : 'text/primary'}>
          {score}
        </Text>
        <Text variant="label/xs" color="text/tertiary">
          {label}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
  text: { gap: 2, flex: 1 },
  right: { alignItems: 'flex-end' },
});
