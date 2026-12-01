import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import { ChallengeListItem } from '@/components/cards/challenge-list-item';
import { NavBar } from '@/components/navigation/nav-bar';
import { FilterChip } from '@/components/ui/filter-chip';
import { Text } from '@/components/ui/text';
import type { Difficulty, Playable } from '@/data/catalog';
import { useTheme } from '@/theme/theme-provider';
import { useBestLabel } from '@/features/game/player-data';

import { playableMeta } from './format';

type Filter = 'ALL' | Difficulty;

/** B2 · Challenge kataloğu ve B3 · Zamana karşı listesi (zorluğa göre filtre). */
export function CatalogScreen({ title, items, countKey }: { title: string; items: Playable[]; countKey: 'catalog.challengeCount' | 'catalog.timeCount' }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const bestOf = useBestLabel();
  const [filter, setFilter] = useState<Filter>('ALL');
  const list = filter === 'ALL' ? items : items.filter((p) => p.difficulty === filter);
  const played = items.filter((p) => bestOf(p)).length;
  const filters: Filter[] = ['ALL', 'KOLAY', 'ORTA', 'ZOR'];

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={title} />
      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.chips}>
              {filters.map((f) => (
                <FilterChip key={f} label={f === 'ALL' ? t('common.all') : t(`common.difficulty.${f}`)} selected={filter === f} onPress={() => setFilter(f)} />
              ))}
            </View>
            <Text variant="body/s" color="text/tertiary">
              {t(countKey, { count: items.length, played })}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ChallengeListItem
            title={item.name}
            meta={playableMeta(item, t)}
            difficulty={t(`common.difficulty.${item.difficulty}`)}
            icon={item.type === 'ZAMANA_KARSI' || (item.type === 'CHALLENGE' && item.timeLimitSec) ? 'timer' : item.id.startsWith('serbest') ? 'run' : 'target'}
            tone={item.type === 'ZAMANA_KARSI' ? 'brand' : 'neutral'}
            best={bestOf(item)}
            bestLabel={t('common.yourBest')}
            notPlayedLabel={t('common.notPlayed')}
            onPress={() => router.push({ pathname: '/challenge/[id]', params: { id: item.id } })}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: { gap: 12, marginBottom: 12 },
  chips: { flexDirection: 'row', gap: 8 },
});
