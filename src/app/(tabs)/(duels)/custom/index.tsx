import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { useCustomChallenges } from '@/features/custom/custom-store';
import { requirePremium } from '@/features/premium/premium-store';
import { playableMeta } from '@/features/play/format';
import { useTheme } from '@/theme/theme-provider';

/** D6 · Özel challenge'larım. Uçak ikonu doğrudan D2'ye (arkadaş seçimi) gönderir. */
export default function MyCustom() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const items = useCustomChallenges((s) => s.items);
  useFocusEffect(
    useCallback(() => {
      void useCustomChallenges.getState().refresh();
    }, []),
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('custom.listTitle')} />
      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListHeaderComponent={
          <Text variant="body/s" color="text/tertiary" style={{ marginBottom: 12 }}>
            {t('custom.listCount', { count: items.length })}
          </Text>
        }
        ListFooterComponent={
          <Text variant="body/s" color="text/tertiary" style={{ marginTop: 12 }}>
            {t('custom.listNote')}
          </Text>
        }
        renderItem={({ item }) => (
          <Card
            onPress={() => router.push({ pathname: '/challenge/[id]', params: { id: item.id } })}
            accessibilityLabel={item.name}
            style={styles.row}>
            <IconTile icon={item.type === 'ZAMANA_KARSI' ? 'timer' : 'target'} tone="brand" />
            <View style={styles.text}>
              <Text variant="body/l">{item.name}</Text>
              <Text variant="body/s" color="text/tertiary">
                {playableMeta(item, t)}
              </Text>
              <Tag label={t(`common.difficulty.${item.difficulty}`)} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('custom.sendThis', { name: item.name })}
              onPress={() => router.push({ pathname: '/duel/friends', params: { challenge: item.id } })}
              style={styles.send}>
              <Icon name="send" size={22} color="brand/primary" />
            </Pressable>
          </Card>
        )}
      />
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button label={t('custom.new')} leadingIcon="add" onPress={() => requirePremium('custom', '/custom/new')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingLeft: 16, paddingRight: 8 },
  text: { flex: 1, gap: 4 },
  send: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  actions: { paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
});
