import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { SegmentControl } from '@/components/ui/segment-control';
import { Text } from '@/components/ui/text';
import { LEAGUE_TABLE, LEAGUES, type Mode, type Period } from '@/data/mock-rankings';
import { useMe } from '@/features/profile/use-me';
import { TableRows, TableSelectors } from '@/features/rankings/leaderboard';
import { useBoard, useLeague } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/**
 * C3 · Lig detayı. C1 ile aynı seçiciler, kapsam bu lige sabit.
 * Küçük ligde kendi satırın tabloda görünür; ayrıca altta sabitlenmez (Figma C3).
 */
export default function LeagueDetail() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const me = useMe();
  const live = isSupabaseConfigured;
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const [mode, setMode] = useState<Mode>('challenge');
  const [period, setPeriod] = useState<Period>('season');
  const [view, setView] = useState('total');
  const names = { me: t('rankings.you', { name: me.name }), hidden: t('rankings.hiddenPlayer') };
  const league = useLeague(id, live);
  const board = useBoard({ scope: 'league', mode, period, view, leagueId: id }, names, live);

  const mock = LEAGUES.find((l) => l.id === id);
  const info = live
    ? league.league && { name: league.league.name, members: league.league.members.length, owner: league.league.owned ? 'sen' : league.league.owner }
    : mock && { name: mock.name, members: mock.members, owner: mock.owner };

  // Üyelikten çıkarıldıysa ya da lig silindiyse tabloya dön.
  if ((live && league.error) || (!live && !mock)) return <Redirect href="/siralama?scope=leagues" />;
  if (!info) {
    return (
      <View style={[styles.flex, styles.center, { backgroundColor: colors['surface/base'] }]}>
        <ActivityIndicator color={colors['brand/primary']} />
      </View>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={info.name} action={{ icon: 'settings', label: t('rankings.settings'), onPress: () => router.push({ pathname: '/league/[id]/settings', params: { id } }) }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.meta}>
          <Text variant="body/s" color="text/tertiary">
            {t('rankings.leagueMeta', { count: info.members, owner: info.owner })}
          </Text>
          {/* Yalnızca kurucu davet eder (docs/01 §6.7). */}
          {!live || league.league?.owned ? (
            <Button kind="outline" label={t('rankings.invite')} leadingIcon="user-add" style={styles.invite} onPress={() => router.push({ pathname: '/league/[id]/invite', params: { id } })} />
          ) : null}
        </View>
        <SegmentControl
          value={mode}
          onChange={(m) => {
            setMode(m);
            setView('total');
          }}
          options={[
            { value: 'challenge', label: t('rankings.modeChallenge') },
            { value: 'time', label: t('rankings.modeTime') },
          ]}
        />
        <TableSelectors mode={mode} period={period} view={view} onPeriod={setPeriod} onView={setView} />
        {live && board.loading && !board.board ? (
          <ActivityIndicator color={colors['brand/primary']} style={styles.loading} />
        ) : live && board.error ? (
          <Text variant="body/m" color="text/secondary">
            {t('rankings.loadError')}
          </Text>
        ) : live && !board.board?.rows.length ? (
          <Text variant="body/m" color="text/secondary">
            {t('system.emptyTableBody', { table: info.name })}
          </Text>
        ) : (
          <TableRows rows={live ? (board.board?.rows ?? []) : LEAGUE_TABLE} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  invite: { minHeight: 36, paddingHorizontal: 12 },
  loading: { marginTop: 24 },
});
