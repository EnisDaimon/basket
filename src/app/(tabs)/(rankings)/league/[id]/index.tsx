import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { SegmentControl } from '@/components/ui/segment-control';
import { Text } from '@/components/ui/text';
import { LEAGUE_TABLE, LEAGUES, type Mode, type Period } from '@/data/mock-rankings';
import { TableRows, TableSelectors } from '@/features/rankings/leaderboard';
import { useTheme } from '@/theme/theme-provider';

/**
 * C3 · Lig detayı. C1 ile aynı seçiciler, kapsam bu lige sabit.
 * Küçük ligde kendi satırın tabloda görünür; ayrıca altta sabitlenmez (Figma C3).
 */
export default function LeagueDetail() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const league = LEAGUES.find((l) => l.id === id);
  const [mode, setMode] = useState<Mode>('challenge');
  const [period, setPeriod] = useState<Period>('season');
  const [view, setView] = useState('total');
  if (!league) return <Redirect href="/siralama" />;

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar
        title={league.name}
        action={{ icon: 'settings', label: t('rankings.settings'), onPress: () => router.push({ pathname: '/league/[id]/settings', params: { id: league.id } }) }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.meta}>
          <Text variant="body/s" color="text/tertiary">
            {t('rankings.leagueMeta', { count: league.members, owner: league.owner })}
          </Text>
          <Button kind="outline" label={t('rankings.invite')} leadingIcon="user-add" style={styles.invite} onPress={() => router.push({ pathname: '/league/[id]/invite', params: { id: league.id } })} />
        </View>
        <SegmentControl
          value={mode}
          onChange={setMode}
          options={[
            { value: 'challenge', label: t('rankings.modeChallenge') },
            { value: 'time', label: t('rankings.modeTime') },
          ]}
        />
        <TableSelectors mode={mode} period={period} view={view} onPeriod={setPeriod} onView={setView} />
        <TableRows rows={LEAGUE_TABLE} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  invite: { minHeight: 36, paddingHorizontal: 12 },
});
