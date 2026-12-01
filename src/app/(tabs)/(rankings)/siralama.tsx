import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { LeaderboardRow } from '@/components/cards/leaderboard-row';
import { LeagueCard } from '@/components/cards/list-rows';
import { RequestRow } from '@/components/cards/profile-parts';
import { SectionHeader } from '@/components/ui/section-header';
import { TopBar } from '@/components/navigation/top-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { SegmentControl } from '@/components/ui/segment-control';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { MOCK_PLAYER } from '@/data/mock-player';
import { CITY_PLAYERS, CITY_TABLE, COUNTRY_TABLE, LEAGUES, ME_CITY, ME_COUNTRY, type Entry, type Mode, type Period, type Scope } from '@/data/mock-rankings';
import { requirePremium } from '@/features/premium/premium-store';
import { useMe } from '@/features/profile/use-me';
import { openEntry, TableRows, TableSelectors } from '@/features/rankings/leaderboard';
import {
  acceptLeagueInvite,
  declineLeagueInvite,
  seasonInfo,
  useBoard,
  useIncomingLeagueInvites,
  useMyLeagues,
  type LeagueSummary,
} from '@/features/rankings/rankings-service';
import { useDemoEmpty } from '@/features/system/system-store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/** ?scope=leagues|city|country ile başlangıç kapsamı seçilebilir (derin bağlantı / bildirim). */
export default function RankingsRoute() {
  const { scope } = useLocalSearchParams<{ scope?: Scope }>();
  return <Rankings key={scope ?? 'city'} initialScope={scope ?? 'city'} />;
}

const MOCK_LEAGUES: LeagueSummary[] = LEAGUES.map((l) => ({ id: l.id, name: l.name, members: l.members, owner: l.owner, ownedByMe: l.ownedByMe, myRank: l.myRank }));

/** C1 · Sıralama sekmesi (varsayılan: Şehrim · Challenge · Bu sezon · Toplam) ve C2 · Liglerim. */
function Rankings({ initialScope }: { initialScope: Scope }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const me = useMe();
  const live = isSupabaseConfigured;
  const [scope, setScope] = useState<Scope>(initialScope);
  const [mode, setMode] = useState<Mode>('challenge');
  const [period, setPeriod] = useState<Period>('season');
  const [view, setView] = useState('total');
  const season = seasonInfo();
  const empty = useDemoEmpty();

  const boardScope = scope === 'country' ? 'country' : 'city';
  const names = { me: t('rankings.you', { name: me.name }), hidden: t('rankings.hiddenPlayer') };
  const live_ = useBoard({ scope: boardScope, mode, period, view }, names, live && scope !== 'leagues');
  const myLeagues = useMyLeagues(live);

  // Sahte mod: Figma örnek verisi.
  const rows: Entry[] = live ? (live_.board?.rows ?? []) : scope === 'country' ? COUNTRY_TABLE : CITY_TABLE;
  const mine: Entry | undefined = live ? live_.board?.me : scope === 'country' ? ME_COUNTRY : ME_CITY;
  const city = live ? (live_.board?.city ?? me.city) : MOCK_PLAYER.city;
  const players = live ? (live_.board?.players ?? 0) : CITY_PLAYERS;
  const leagues = empty ? [] : live ? (myLeagues.leagues ?? []) : MOCK_LEAGUES;
  const tableEmpty = empty || (live && !live_.loading && !live_.error && rows.length === 0);
  const createLeague = () => requirePremium('league', '/league/new');

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <TopBar title={t('rankings.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.season}>
          <Tag kind="brand" icon="timer" label={live ? `${season.month} sezonu` : t('rankings.season')} />
          <Text variant="body/s" color="text/tertiary">
            {t('rankings.seasonLeft', { count: live ? season.daysLeft : MOCK_PLAYER.daysLeft })}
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
            {live ? <IncomingInvites /> : null}
            {leagues.length ? (
              <Text variant="body/s" color="text/tertiary">
                {t('rankings.leagueCount', { count: leagues.length })}
              </Text>
            ) : live && !myLeagues.leagues && !empty ? (
              <ActivityIndicator color={colors['brand/primary']} />
            ) : (
              <EmptyState icon="group" title={t('system.emptyLeaguesTitle')} body={t('system.emptyLeaguesBody')} />
            )}
            <View style={styles.gap8}>
              {leagues.map((l) => (
                <LeagueCard
                  key={l.id}
                  name={l.name}
                  meta={t('rankings.leagueMeta', { count: l.members, owner: l.ownedByMe ? 'sen' : l.owner })}
                  rankLabel={t('rankings.yourRank')}
                  rank={l.myRank != null ? `#${l.myRank}` : t('rankings.noRank')}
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
                    {t('rankings.cityPlayers', { city, count: players.toLocaleString('tr-TR') })}
                  </Text>
                ) : null
              }
            />
            {live && live_.loading && !live_.board ? (
              <ActivityIndicator color={colors['brand/primary']} style={styles.loading} />
            ) : live && live_.error ? (
              <Text variant="body/m" color="text/secondary">
                {t('rankings.loadError')}
              </Text>
            ) : tableEmpty ? (
              <>
                <EmptyState
                  icon="trophy"
                  title={t('system.emptyTableTitle')}
                  body={t('system.emptyTableBody', { table: scope === 'city' ? city : t('rankings.scopeCountry') })}
                />
                <Button label={t('home.play')} leadingIcon="play-fill" onPress={() => router.navigate('/catalog')} />
              </>
            ) : (
              <TableRows rows={rows} />
            )}
          </>
        )}
      </ScrollView>
      {scope !== 'leagues' && !tableEmpty && !(live && live_.error) ? (
        // Kendi satırın her zaman altta sabit (docs/03 C-1, 3. adım). Tabloda skorun yoksa bunu söyler.
        <View style={[styles.me, { backgroundColor: colors['surface/base'], borderTopColor: colors['border/subtle'] }]}>
          {mine ? (
            <LeaderboardRow rank={mine.rank.toLocaleString('tr-TR')} name={mine.name} meta={t('rankings.games', { count: mine.games })} score={String(mine.score)} change={mine.change} me onPress={openEntry(mine)} />
          ) : live && live_.board ? (
            <Text variant="body/s" color="text/tertiary" style={styles.notRanked}>
              {t('rankings.notRanked')}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Bana gelen lig davetleri: Katıl → lige gir ve ligi aç, Reddet → davet kapanır.
 * Push bildirimi gelmese de (Apple üyeliği yok) davet burada görünür; realtime sinyaliyle anında gelir.
 */
function IncomingInvites() {
  const { t } = useTranslation();
  const { invites, reload } = useIncomingLeagueInvites(true);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState(false);
  if (!invites?.length) return null;

  const respond = async (leagueId: string, accept: boolean) => {
    if (busy) return;
    setBusy(leagueId);
    setError(false);
    const res = accept ? await acceptLeagueInvite(leagueId) : await declineLeagueInvite(leagueId);
    setBusy(undefined);
    if (res.error) {
      setError(true);
      return reload();
    }
    reload();
    if (accept) router.push({ pathname: '/league/[id]', params: { id: leagueId } });
  };

  return (
    <View style={styles.gap8}>
      <SectionHeader title={t('rankings.incomingInvites', { count: invites.length })} />
      {invites.map((i) => (
        <RequestRow
          key={i.leagueId}
          name={i.name}
          meta={t('rankings.incomingInviteMeta', { inviter: i.inviter, count: i.members })}
          acceptLabel={t('rankings.joinInvite', { name: i.name })}
          declineLabel={t('rankings.declineInvite', { name: i.name })}
          onAccept={() => void respond(i.leagueId, true)}
          onDecline={() => void respond(i.leagueId, false)}
        />
      ))}
      {error ? (
        <Text variant="body/s" color="game/invalid" accessibilityLiveRegion="polite">
          {t('rankings.inviteFailed')}
        </Text>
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
  loading: { marginTop: 24 },
  notRanked: { paddingVertical: 8 },
});
