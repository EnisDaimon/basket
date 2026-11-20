import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';

type Props = {
  title: string;
  meta: string;
  difficulty: string;
  icon: IconName;
  tone?: 'neutral' | 'brand';
  best?: string;
  bestLabel: string;
  notPlayedLabel: string;
  onPress: () => void;
};

/** Figma: Components / Challenge List Item (B2, B3). */
export function ChallengeListItem({ title, meta, difficulty, icon, tone = 'neutral', best, bestLabel, notPlayedLabel, onPress }: Props) {
  return (
    <Card onPress={onPress} accessibilityLabel={`${title}, ${meta}, ${difficulty}, ${best ? `${bestLabel} ${best}` : notPlayedLabel}`} style={styles.row}>
      <IconTile icon={icon} tone={tone} />
      <View style={styles.text}>
        <Text variant="body/l">{title}</Text>
        <Text variant="body/s" color="text/tertiary">
          {meta}
        </Text>
        <Tag label={difficulty} />
      </View>
      <View style={styles.best}>
        <Text variant="label/xs" color="text/tertiary">
          {best ? bestLabel : notPlayedLabel}
        </Text>
        <Text variant="numeric" color={best ? 'state/success' : 'text/tertiary'}>
          {best ?? '—'}
        </Text>
      </View>
      <Icon name="chevron-right" size={20} color="text/tertiary" />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingLeft: 16, paddingRight: 12 },
  text: { flex: 1, gap: 4 },
  best: { alignItems: 'flex-end' },
});
