import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';

type RowProps = {
  title: string;
  meta: string;
  icon: IconName;
  tone?: 'neutral' | 'brand' | 'lime';
  /** Verilirse sağda "Yakında" etiketi gösterilir ve satır dokunulamaz. */
  soonLabel?: string;
  onPress?: () => void;
};

/** İdman · oyun ve bölüm satırı (Challenge List Item'ın sade hali). */
export function IdmanRow({ title, meta, icon, tone = 'neutral', soonLabel, onPress }: RowProps) {
  const pressable = !soonLabel && onPress;
  return (
    <Card
      onPress={pressable ? onPress : undefined}
      accessibilityLabel={`${title}, ${meta}`}
      style={styles.row}>
      <IconTile icon={icon} tone={tone} />
      <View style={styles.text}>
        <Text variant="body/l">{title}</Text>
        <Text variant="body/s" color="text/tertiary">
          {meta}
        </Text>
      </View>
      {soonLabel ? <Tag label={soonLabel} /> : <Icon name="chevron-right" size={20} color="text/tertiary" />}
    </Card>
  );
}

type VideoProps = { title: string; meta: string; soon: boolean; onPress?: () => void };

/** İdman · video satırı: solda oynat simgeli küçük kapak. */
export function VideoRow({ title, meta, soon, onPress }: VideoProps) {
  const { colors } = useTheme();
  return (
    <Card kind="row" onPress={soon ? undefined : onPress} accessibilityLabel={`${title}, ${meta}`} style={styles.videoRow}>
      <View style={[styles.thumb, { backgroundColor: colors['surface/sunken'], borderColor: colors['border/subtle'] }]}>
        <Icon name="play-circle" size={24} color={soon ? 'text/tertiary' : 'brand/primary'} />
      </View>
      <View style={styles.text}>
        <Text variant="body/l" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="body/s" color="text/tertiary" numberOfLines={2}>
          {meta}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingLeft: 16, paddingRight: 12 },
  text: { flex: 1, gap: 4 },
  videoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  thumb: { width: 72, height: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
