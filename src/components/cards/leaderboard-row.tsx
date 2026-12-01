import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Avatar } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';

type Props = {
  rank: number | string;
  name: string;
  meta: string;
  score: string;
  change?: number;
  me?: boolean;
  hidden?: boolean;
  avatarUri?: string | null;
  /** Verilirse satır dokunulabilir (oyuncu profili). */
  onPress?: () => void;
};

const MEDAL: Record<number, ColorToken> = { 1: 'rank/gold', 2: 'rank/silver', 3: 'rank/bronze' };

/** Figma: Components / Leaderboard Row (Gold / Silver / Bronze / Default / Me). */
export function LeaderboardRow({ rank, name, meta, score, change, me = false, hidden = false, avatarUri, onPress }: Props) {
  const { colors } = useTheme();
  const medal = typeof rank === 'number' && !me ? MEDAL[rank] : undefined;
  const { t } = useTranslation();
  const changeLabel = change ? (change > 0 ? t('rankings.up', { count: change }) : t('rankings.down', { count: -change })) : '';
  const base = t('rankings.rowA11y', { rank, name, score });
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={changeLabel ? `${base}, ${changeLabel}` : base}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors['surface/sunken'] : me ? colors['rank/me'] : colors['surface/raised'],
          borderColor: me ? colors['brand/primary'] : colors['border/subtle'],
          borderWidth: me ? 1.5 : 1,
        },
      ]}>
      <View style={[styles.rank, medal && { backgroundColor: colors[medal] }]}>
        <Text variant="label/m" color={medal ? 'text/on-accent' : me ? 'brand/primary' : 'text/secondary'}>
          {String(rank)}
        </Text>
      </View>
      <Avatar size={36} hidden={hidden} me={me} uri={avatarUri} />
      <View style={styles.text}>
        <Text variant="body/l" color={hidden ? 'text/tertiary' : 'text/primary'} numberOfLines={1}>
          {name}
        </Text>
        <Text variant="body/s" color="text/tertiary">
          {meta}
        </Text>
      </View>
      <View style={styles.right}>
        <Text variant="numeric" color={hidden ? 'text/tertiary' : 'text/primary'}>
          {score}
        </Text>
        {change ? (
          <View style={styles.change}>
            <Icon name={change > 0 ? 'caret-up' : 'caret-down'} size={16} color={change > 0 ? 'state/success' : 'game/invalid'} />
            <Text variant="label/xs" color={change > 0 ? 'state/success' : 'game/invalid'}>
              {String(Math.abs(change))}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 12, paddingRight: 16 },
  rank: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  right: { alignItems: 'flex-end' },
  change: { flexDirection: 'row', alignItems: 'center' },
});
