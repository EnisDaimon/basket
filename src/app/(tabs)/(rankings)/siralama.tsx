import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { LeaderboardRow } from '@/components/cards/leaderboard-row';
import { LeagueCard } from '@/components/cards/list-rows';
import { EmptyState } from '@/components/ui/empty-state';
import { TopBar } from '@/components/navigation/top-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SegmentControl } from '@/components/ui/segment-control';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { MOCK_PLAYER } from '@/data/mock-player';
import { CITY_PLAYERS, CITY_TABLE, COUNTRY_TABLE, LEAGUES, ME_CITY, ME_COUNTRY, type Mode, type Period, type Scope } from '@/data/mock-rankings';
import { TableRows, TableSelectors } from '@/features/rankings/leaderboard';
import { requirePremium } from '@/features/premium/premium-store';
import { useDemoEmpty } from '@/features/system/system-store';
import { useTheme } from '@/theme/theme-provider';

/** ?scope=leagues|city|country ile başlangıç kapsamı seçilebilir (derin bağlantı / bildirim). */
export default function RankingsRoute() {
  const { scope } = useLocalSearchParams<{ scope?: Scope }>();
  return <Rankings key={scope ?? 'city'} initialScope={scope ?? 'city'} />;
}

/** C1 · Sıralama sekmesi (varsayılan: Şehrim · Challenge · Bu sezon · Toplam) ve C2 · Liglerim. */
function Rankings({ initialScope }: { initialScope: Scope }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [scope, setScope] = useState<Scope>(initialScope);
  const [mode, setMode] = useState<Mode>('challenge');
  const [period, setPeriod] = useState<Period>('season');
  const [view, setView] = useState('total');

  const me = scope === 'country' ? ME_COUNTRY : ME_CITY;
  const rows = scope === 'country' ? COUNTRY_TABLE : CITY_TABLE;

  const empty = useDemoEmpty();
  const leagues = empty ? [] : LEAGUES;
  const createLeague = () => requirePremium('league', '/league/new');

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <TopBar title={t('rankings.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.season}>
          <Tag kind="brand" icon="timer" label={t('rankings.season')} />
          <Text variant="body/s" color="text/tertiary">
            {t('rankings.seasonLeft', { count: MOCK_PLAYER.daysLeft })}
          </Text>
        </View>
        <SegmentControl
          value={scope}
          onChange={setScope}
          options={[
            { value: 'leagues', label: t('rankings.scopeLeagues') },
            { value: 'city', label: t('rankings.scopeCity') },
            { value: 'country', label: t('rankings.scopeCountry') },
          ]}
        />
        {scope === 'leagues' ? (
          <>
            {leagues.length ? (
              <Text variant="body/s" color="text/tertiary">
                {t('rankings.leagueCount', { count: leagues.length })}
              </Text>
            ) : (
              <EmptyState icon="group" title={t('system.emptyLeaguesTitle')} body={t('system.emptyLeaguesBody')} />
            )}
            <View style={styles.gap8}>
              {leagues.map((l) => (
                <LeagueCard
                  key={l.id}
                  name={l.name}
                  meta={t('rankings.leagueMeta', { count: l.members, owner: l.owner })}
                  rankLabel={t('rankings.yourRank')}
                  rank={`#${l.myRank}`}
                  owner={l.ownedByMe}
                  onPress={() => router.push({ pathname: '/league/[id]', params: { id: l.id } })}
                />
              ))}
            </View>
            {leagues.length ? (
            <Card kind="row" style={[styles.create, { borderStyle: 'dashed' }]}>
              <View style={styles.row}>
                <Text variant="title/s">{t('rankings.createTitle')}</Text>
                <Tag kind="brand" icon="crown" label={t('rankings.premium')} />
              </View>
              <Text variant="body/s" color="text/secondary">
                {t('rankings.createBody')}
              </Text>
              <Button kind="outline" label={t('rankings.create')} leadingIcon="add" onPress={createLeague} />
            </Card>
            ) : (
              <Button kind="outline" label={t('rankings.create')} leadingIcon="add" onPress={createLeague} />
            )}
          </>
        ) : (
          <>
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
            <TableSelectors
              mode={mode}
              period={period}
              view={view}
              onPeriod={setPeriod}
              onView={setView}
              right={
                scope === 'city' ? (
                  <Text variant="body/s" color="text/tertiary">
                    {t('rankings.cityPlayers', { city: MOCK_PLAYER.city, count: CITY_PLAYERS.toLocaleString('tr-TR') })}
                  </Text>
                ) : null
              }
            />
            {empty ? (
              <>
                <EmptyState
                  icon="trophy"
                  title={t('system.emptyTableTitle')}
                  body={t('system.emptyTableBody', { table: scope === 'city' ? MOCK_PLAYER.city : t('rankings.scopeCountry') })}
                />
                <Button label={t('home.play')} leadingIcon="play-fill" onPress={() => router.navigate('/catalog')} />
              </>
            ) : (
              <TableRows rows={rows} />
            )}
          </>
        )}
      </ScrollView>
      {scope !== 'leagues' && !empty ? (
        // Kendi satırın her zaman altta sabit (docs/03 C-1, 3. adım).
        <View style={[styles.me, { backgroundColor: colors['surface/base'], borderTopColor: colors['border/subtle'] }]}>
          <LeaderboardRow rank={me.rank.toLocaleString('tr-TR')} name={me.name} meta={t('rankings.games', { count: me.games })} score={String(me.score)} change={me.change} me />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  season: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gap8: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  create: { padding: 16, gap: 10 },
  me: { paddingHorizontal: 16, paddingVertical: 8, borderTopWidth: 1 },
});
