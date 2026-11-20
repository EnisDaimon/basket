import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';

type Props = {
  kind: 'incoming' | 'active' | 'finished';
  eyebrow: string;
  time: string;
  title: string;
  meta: string;
  icon: IconName;
  tone?: 'neutral' | 'brand';
  rightLabel?: string;
  rightValue?: string;
  onPress: () => void;
  onAccept?: () => void;
  onDecline?: () => void;
  acceptLabel?: string;
  declineLabel?: string;
};

/** Figma: Components / Duel Card (Incoming / Active / Finished). */
export function DuelCard(p: Props) {
  const { colors } = useTheme();
  const eyebrowColor: ColorToken = p.kind === 'incoming' ? 'brand/primary' : p.kind === 'active' ? 'state/success' : 'text/tertiary';
  return (
    <Card
      onPress={p.onPress}
      accessibilityLabel={`${p.eyebrow}. ${p.title}, ${p.meta}, ${p.time}`}
      style={[styles.card, p.kind === 'incoming' && { borderColor: colors['brand/primary'], borderWidth: 1.5 }]}>
      <View style={styles.top}>
        <View style={styles.eyebrow}>
          <Icon name="sword" size={14} color={eyebrowColor} />
          <Text variant="label/s" color={eyebrowColor}>
            {p.eyebrow}
          </Text>
        </View>
        <Text variant="body/s" color="text/tertiary">
          {p.time}
        </Text>
      </View>
      <View style={styles.main}>
        <IconTile icon={p.icon} tone={p.tone} />
        <View style={styles.text}>
          <Text variant="body/l">{p.title}</Text>
          <Text variant="body/s" color="text/tertiary">
            {p.meta}
          </Text>
        </View>
        {p.rightValue ? (
          <View style={styles.right}>
            <Text variant="label/xs" color="text/tertiary">
              {p.rightLabel}
            </Text>
            <Text variant="numeric" color={p.kind === 'finished' ? 'state/success' : 'text/primary'}>
              {p.rightValue}
            </Text>
          </View>
        ) : null}
      </View>
      {p.kind === 'incoming' && p.onAccept ? (
        <View style={styles.actions}>
          <Button kind="outline" label={p.declineLabel ?? ''} fill onPress={p.onDecline} style={styles.small} />
          <Button kind="secondary" label={p.acceptLabel ?? ''} fill onPress={p.onAccept} style={styles.small} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  main: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  right: { alignItems: 'flex-end' },
  actions: { flexDirection: 'row', gap: 8 },
  small: { minHeight: 44 },
});
