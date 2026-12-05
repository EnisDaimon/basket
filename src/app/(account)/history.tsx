import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SessionRow } from '@/components/cards/session-row';
import { NavBar } from '@/components/navigation/nav-bar';
import { EmptyState } from '@/components/ui/empty-state';
import { FilterChip } from '@/components/ui/filter-chip';
import { Text } from '@/components/ui/text';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { playableIcon } from '@/features/duels/format';
import { useHistory } from '@/features/game/player-data';
import { useDemoEmpty } from '@/features/system/system-store';
import { useTheme } from '@/theme/theme-provider';

type Filter = 'all' | 'CHALLENGE' | 'ZAMANA_KARSI';

/** E3 · Oyun geçmişi: güne göre gruplu, mod filtresi. */
export default function History() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const empty = useDemoEmpty();
  const history = useHistory();
  const items = (empty ? [] : history).filter((h) => filter === 'all' || findAnyPlayable(h.playableId)?.type === filter);
  const days = [...new Set(items.map((h) => h.day))];

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('profile.historyTitle')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.chips}>
          <FilterChip label={t('profile.filterAll')} selected={filter === 'all'} onPress={() => setFilter('all')} />
          <FilterChip label={t('profile.totalChallenge')} selected={filter === 'CHALLENGE'} onPress={() => setFilter('CHALLENGE')} />
          <FilterChip label={t('profile.totalTime')} selected={filter === 'ZAMANA_KARSI'} onPress={() => setFilter('ZAMANA_KARSI')} />
        </View>
        {!items.length ? <EmptyState icon="basketball" title={t('system.emptyHistoryTitle')} body={t('system.emptyHistoryBody')} /> : null}
        {days.map((day) => (
          <View key={day} style={styles.group}>
            <Text variant="label/s" color="text/tertiary" accessibilityRole="header">
              {day}
            </Text>
            {items
              .filter((h) => h.day === day)
              .map((h) => {
                const p = findAnyPlayable(h.playableId);
                if (!p) return null;
                const { icon, tone } = playableIcon(p);
                return (
                  <SessionRow
                    key={h.attemptId}
                    title={p.name}
                    meta={h.when}
                    score={h.score}
                    label={h.label}
                    success={h.success}
                    icon={icon}
                    tone={tone}
                    onPress={() => router.push({ pathname: '/attempt/[id]', params: { id: h.attemptId } })}
                  />
                );
              })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 20, paddingBottom: 32 },
  chips: { flexDirection: 'row', gap: 8 },
  group: { gap: 8 },
});
