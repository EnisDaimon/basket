import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { SegmentControl } from '@/components/ui/segment-control';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { CHALLENGES, TIME_ATTACKS, type Playable } from '@/data/catalog';
import { useCustomChallenges } from '@/features/custom/custom-store';
import { playableIcon } from '@/features/duels/format';
import { playableMeta } from '@/features/play/format';
import { useTheme } from '@/theme/theme-provider';

type Source = 'catalog' | 'time' | 'custom';

/** D2 · Düello gönder, 1/2: challenge seç (Katalog / Zamana karşı / Özel challenge'larım). */
export default function SendDuelPick() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ challenge?: string; friend?: string }>();
  const custom = useCustomChallenges((s) => s.items);
  const [source, setSource] = useState<Source>('catalog');
  const [selected, setSelected] = useState<string | undefined>(params.challenge);
  const list: Playable[] = source === 'catalog' ? CHALLENGES : source === 'time' ? TIME_ATTACKS : custom;

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('duels.sendStep1')} />
      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 12 }}>
            <SegmentControl
              value={source}
              onChange={setSource}
              options={[
                { value: 'catalog', label: t('duels.srcCatalog') },
                { value: 'time', label: t('duels.srcTime') },
                { value: 'custom', label: t('duels.srcCustom') },
              ]}
            />
          </View>
        }
        renderItem={({ item }) => {
          const sel = item.id === selected;
          const { icon, tone } = playableIcon(item);
          return (
            <Card
              onPress={() => setSelected(item.id)}
              accessibilityLabel={item.name}
              style={[styles.row, sel && { borderColor: colors['brand/primary'], borderWidth: 1.5, backgroundColor: colors['rank/me'] }]}>
              <IconTile icon={icon} tone={tone} />
              <View style={styles.text}>
                <Text variant="body/l">{item.name}</Text>
                <Text variant="body/s" color="text/tertiary">
                  {playableMeta(item, t)}
                </Text>
                <Tag label={t(`common.difficulty.${item.difficulty}`)} />
              </View>
              <Icon name={sel ? 'check-circle' : 'circle'} size={24} color={sel ? 'brand/primary' : 'text/disabled'} />
            </Card>
          );
        }}
      />
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button label={t('duels.next')} disabled={!selected} onPress={() => selected && router.push({ pathname: '/duel/friends', params: params.friend ? { challenge: selected, friend: params.friend } : { challenge: selected } })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingLeft: 16, paddingRight: 12 },
  text: { flex: 1, gap: 4 },
  actions: { paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
});
