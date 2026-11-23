import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import type { Medal } from '@/data/mock-profile';
import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';

/** Figma: Profile Header (E1, E2). */
export function ProfileHeader({ name, handle, city, actions, avatarUri }: { name: string; handle: string; city: string; actions?: ReactNode; avatarUri?: string | null }) {
  return (
    <Card kind="row" style={styles.header}>
      <View style={styles.identity}>
        <Avatar size={72} uri={avatarUri} />
        <View style={styles.gap4}>
          <Text variant="title/l">{name}</Text>
          <Text variant="body/s" color="text/tertiary">{`@${handle}`}</Text>
          <Tag label={city} icon="map-pin" iconColor="state/success" />
        </View>
      </View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </Card>
  );
}

const MEDAL: Record<Medal, ColorToken> = { gold: 'rank/gold', silver: 'rank/silver', bronze: 'rank/bronze' };

/** Figma: Components / Season Badge. */
export function SeasonBadge({ medal, season, label }: { medal: Medal; season: string; label: string }) {
  const { colors } = useTheme();
  return (
    <Card kind="row" style={styles.badge}>
      <View style={[styles.medal, { backgroundColor: colors[MEDAL[medal]] }]} accessibilityElementsHidden>
        <Icon name="medal" size={24} color="text/on-accent" />
      </View>
      <Text variant="label/xs" color="text/tertiary">
        {season}
      </Text>
      <Text variant="label/s">{label}</Text>
    </Card>
  );
}

/** Figma: Components / Shot Row (E3). */
export function ShotRow({ index, zone, result, label, detail }: { index?: number; zone: string; result: 'make' | 'miss' | 'invalid'; label: string; detail: string }) {
  const { colors } = useTheme();
  const icon: IconName = result === 'make' ? 'check-circle' : result === 'miss' ? 'close-circle' : 'warning';
  const color: ColorToken = result === 'make' ? 'state/success' : result === 'miss' ? 'text/tertiary' : 'game/invalid';
  return (
    <View
      accessibilityLabel={`${index ?? '—'}. ${zone}, ${label}, ${detail}`}
      style={[styles.shot, { backgroundColor: colors['surface/raised'], borderBottomColor: colors['border/subtle'] }]}>
      <Text variant="label/s" color="text/tertiary" style={styles.index}>
        {index != null ? String(index) : '—'}
      </Text>
      <Text variant="body/m" style={styles.flex}>
        {zone}
      </Text>
      <Icon name={icon} size={18} color={color} />
      <Text variant="label/s" color={color}>
        {label}
      </Text>
      <Text variant="body/s" color="text/tertiary">
        {detail}
      </Text>
    </View>
  );
}

/** Figma: Components / Request Row (E4). */
export function RequestRow({ name, meta, onAccept, onDecline, acceptLabel, declineLabel }: { name: string; meta: string; onAccept: () => void; onDecline: () => void; acceptLabel: string; declineLabel: string }) {
  const { colors } = useTheme();
  return (
    <Card kind="row" style={styles.request}>
      <Avatar size={40} />
      <View style={styles.flex}>
        <Text variant="body/l">{name}</Text>
        <Text variant="body/s" color="text/tertiary">
          {meta}
        </Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={declineLabel} onPress={onDecline} style={[styles.sq, { borderColor: colors['text/primary'], borderWidth: 1.5 }]}>
        <Icon name="close" size={20} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={acceptLabel} onPress={onAccept} style={[styles.sq, { backgroundColor: colors['brand/secondary'] }]}>
        <Icon name="check" size={20} color="text/on-accent" />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap4: { gap: 4 },
  header: { padding: 16, gap: 16 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  actions: { flexDirection: 'row', gap: 8 },
  badge: { flex: 1, alignItems: 'center', gap: 6, paddingTop: 14, paddingBottom: 12, paddingHorizontal: 8 },
  medal: { width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  shot: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 16, borderBottomWidth: 1 },
  index: { width: 20 },
  request: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 12 },
  sq: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
