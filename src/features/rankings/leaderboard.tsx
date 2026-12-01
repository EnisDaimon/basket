import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { LeaderboardRow } from '@/components/cards/leaderboard-row';
import { SelectChip } from '@/components/ui/select-chip';
import { CHALLENGES, TIME_ATTACKS } from '@/data/catalog';
import type { Entry, Mode, Period } from '@/data/mock-rankings';
import { avatarUrl } from '@/features/friends/social-service';

/** Dönem ve görünüm seçicileri (docs/03 C-1: 4 seçici). View: "total" ya da tek challenge id. */
export function TableSelectors(p: { mode: Mode; period: Period; view: string; onPeriod: (v: Period) => void; onView: (v: string) => void; right?: React.ReactNode }) {
  const { t } = useTranslation();
  const items = p.mode === 'challenge' ? CHALLENGES : TIME_ATTACKS;
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <SelectChip
        title={t('rankings.periodTitle')}
        value={p.period}
        onChange={p.onPeriod}
        options={[
          { value: 'season', label: t('rankings.periodSeason') },
          { value: 'allTime', label: t('rankings.periodAllTime') },
        ]}
      />
      <SelectChip
        title={t('rankings.viewTitle')}
        value={p.view}
        onChange={p.onView}
        options={[{ value: 'total', label: t('rankings.viewTotal') }, ...items.map((c) => ({ value: c.id, label: c.name }))]}
      />
      <View style={{ flex: 1 }} />
      {p.right}
    </View>
  );
}

/** Satıra dokununca: kendi satırın Profil sekmesine, diğer oyuncular profil sayfasına. Gizli oyuncu açılmaz. */
export const openEntry = (e: Pick<Entry, 'me' | 'handle' | 'hidden'>) =>
  e.me ? () => router.navigate('/profil') : e.handle && !e.hidden ? () => router.push({ pathname: '/player/[handle]', params: { handle: e.handle! } }) : undefined;

export function TableRows({ rows }: { rows: Entry[] }) {
  const { t } = useTranslation();
  return (
    <View style={{ gap: 6 }}>
      {rows.map((e) => (
        <LeaderboardRow
          key={`${e.rank}-${e.name}`}
          rank={e.rank}
          name={e.name}
          meta={t('rankings.games', { count: e.games })}
          score={String(e.score)}
          change={e.change}
          me={e.me}
          hidden={e.hidden}
          avatarUri={avatarUrl(e.avatarPath)}
          onPress={openEntry(e)}
        />
      ))}
    </View>
  );
}
