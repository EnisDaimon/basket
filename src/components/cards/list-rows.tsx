import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import type { ColorToken } from '@/theme/tokens';

/** Figma: Components / League Card. */
export function LeagueCard(p: { name: string; meta: string; rankLabel: string; rank: string; owner: boolean; onPress: () => void }) {
  return (
    <Card onPress={p.onPress} accessibilityLabel={`${p.name}, ${p.meta}, ${p.rankLabel} ${p.rank}`} style={styles.league}>
      <IconTile icon="group" tone="brand" />
      <View style={styles.text}>
        <View style={styles.rowCenter}>
          <Text variant="body/l">{p.name}</Text>
          {p.owner ? <Icon name="crown" size={16} color="rank/gold" /> : null}
        </View>
        <Text variant="body/s" color="text/tertiary">
          {p.meta}
        </Text>
      </View>
      <View style={styles.right}>
        <Text variant="label/xs" color="text/tertiary">
          {p.rankLabel}
        </Text>
        <Text variant="numeric">{p.rank}</Text>
      </View>
      <Icon name="chevron-right" size={20} color="text/tertiary" />
    </Card>
  );
}

/** Figma: Components / Member Row. */
export function MemberRow(p: {
  name: string;
  meta: string;
  metaColor?: ColorToken;
  role?: string;
  /** Satır giriş yapan oyuncunun: fotoğrafı profilden gelir. */
  me?: boolean;
  avatarUri?: string | null;
  onPress?: () => void;
  action?: { icon: IconName; label: string; color?: ColorToken; onPress: () => void };
}) {
  return (
    <Card kind="row" style={styles.member}>
      <Pressable
        disabled={!p.onPress}
        accessibilityRole={p.onPress ? 'button' : undefined}
        accessibilityLabel={`${p.name}, ${p.meta}`}
        onPress={p.onPress}
        style={styles.identity}>
        <Avatar size={40} me={p.me} uri={p.avatarUri} />
        <View style={styles.text}>
          <View style={styles.rowCenter}>
            <Text variant="body/l">{p.name}</Text>
            {p.role ? <Tag label={p.role} /> : null}
          </View>
          <Text variant="body/s" color={p.metaColor ?? 'text/tertiary'}>
            {p.meta}
          </Text>
        </View>
      </Pressable>
      {p.action ? (
        <Pressable accessibilityRole="button" accessibilityLabel={p.action.label} onPress={p.action.onPress} style={styles.action}>
          <Icon name={p.action.icon} size={20} color={p.action.color ?? 'text/tertiary'} />
        </Pressable>
      ) : null}
    </Card>
  );
}

/** Figma: Components / Settings Row (Default / Destructive). */
export function SettingsRow(p: { icon: IconName; label: string; value?: string; destructive?: boolean; chevron?: boolean; onPress: () => void }) {
  const color: ColorToken = p.destructive ? 'game/invalid' : 'text/primary';
  return (
    <Card kind="row" onPress={p.onPress} accessibilityLabel={p.value ? `${p.label}, ${p.value}` : p.label} style={styles.settings}>
      <Icon name={p.icon} size={22} color={color} />
      <Text variant="body/l" color={color} style={styles.flex}>
        {p.label}
      </Text>
      {p.value ? (
        <Text variant="body/s" color="text/tertiary" numberOfLines={1} style={styles.value}>
          {p.value}
        </Text>
      ) : null}
      {p.chevron !== false ? <Icon name="chevron-right" size={20} color="text/tertiary" /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  text: { flex: 1, gap: 2 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  right: { alignItems: 'flex-end' },
  league: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, paddingLeft: 16, paddingRight: 12 },
  identity: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  member: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 8 },
  action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  settings: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingLeft: 16, paddingRight: 12 },
  value: { maxWidth: 140 },
});
