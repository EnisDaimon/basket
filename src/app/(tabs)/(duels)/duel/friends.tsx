import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { MemberRow } from '@/components/cards/list-rows';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { DUEL_DAYS, DUEL_FRIENDS, MAX_DUEL_FRIENDS } from '@/data/mock-duels';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { askNotificationsOnce } from '@/features/system/system-store';
import { useDuels } from '@/features/duels/duel-store';
import { useTheme } from '@/theme/theme-provider';

/** D2 · Düello gönder, 2/2: arkadaş seç (en fazla 10) → gönder → D3. */
export default function SendDuelFriends() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { challenge = '' } = useLocalSearchParams<{ challenge: string }>();
  const p = findAnyPlayable(challenge);
  const create = useDuels((s) => s.create);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  if (!p) return <Redirect href="/duellolar" />;

  const full = picked.length >= MAX_DUEL_FRIENDS;
  const list = DUEL_FRIENDS.filter((f) => !q || `${f.name} ${f.handle}`.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR')));
  const toggle = (name: string) => setPicked((s) => (s.includes(name) ? s.filter((x) => x !== name) : full ? s : [...s, name]));

  const send = () => {
    const id = create(p.id, picked);
    router.dismissTo('/duellolar');
    router.push({ pathname: '/duel/[id]', params: { id } });
    askNotificationsOnce();
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('duels.sendStep2')} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.summary}>
          <Tag icon="target" iconColor="state/success" label={p.name} />
          <Text variant="body/s" color="text/tertiary">
            {t('duels.openFor', { count: DUEL_DAYS })}
          </Text>
        </View>
        <TextField label={t('duels.search')} leadingIcon="search" placeholder={t('duels.searchPlaceholder')} value={q} onChangeText={setQ} autoCapitalize="none" />
        <Text variant="label/s" color={full ? 'game/invalid' : 'text/secondary'} accessibilityLiveRegion="polite">
          {full ? t('duels.maxReached', { max: MAX_DUEL_FRIENDS }) : t('duels.selected', { count: picked.length, max: MAX_DUEL_FRIENDS })}
        </Text>
        <View style={styles.list}>
          {list.map((f) => {
            const sel = picked.includes(f.name);
            return (
              <MemberRow
                key={f.name}
                name={f.name}
                meta={f.handle}
                action={{ icon: sel ? 'check-circle' : 'circle', label: t('duels.select', { name: f.name }), color: sel ? 'brand/primary' : 'text/disabled', onPress: () => toggle(f.name) }}
              />
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button label={t('duels.sendTo', { count: picked.length })} leadingIcon="send" disabled={!picked.length} onPress={send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  list: { gap: 6 },
  actions: { paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
});
