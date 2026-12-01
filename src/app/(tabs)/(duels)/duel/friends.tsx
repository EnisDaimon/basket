import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import { MemberRow } from '@/components/cards/list-rows';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { DUEL_DAYS, DUEL_FRIENDS, MAX_DUEL_FRIENDS } from '@/data/mock-duels';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { useDuels } from '@/features/duels/duel-store';
import { useFriends, useFriendsRefresh } from '@/features/friends/friend-store';
import { avatarUrl } from '@/features/friends/social-service';
import { askNotificationsOnce } from '@/features/system/system-store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/** D2 · Düello gönder, 2/2: arkadaş seç (en fazla 10) → gönder → D3. ?friend= ile ön seçili gelir. */
export default function SendDuelFriends() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { challenge = '', friend } = useLocalSearchParams<{ challenge: string; friend?: string }>();
  const p = findAnyPlayable(challenge);
  const create = useDuels((s) => s.create);
  const myFriends = useFriends((s) => s.friends);
  useFriendsRefresh();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>(friend ? [friend] : []);
  const [sending, setSending] = useState(false);
  if (!p) return <Redirect href="/duellolar" />;

  // Alıcılar yalnızca arkadaş listesinden (docs/07 §5.1). Seçim kullanıcı adıyla.
  const friends = isSupabaseConfigured ? myFriends.map((f) => ({ name: f.name, handle: f.handle, avatarPath: f.avatarPath })) : DUEL_FRIENDS.map((f) => ({ name: f.name, handle: f.handle.slice(1), avatarPath: null }));
  const full = picked.length >= MAX_DUEL_FRIENDS;
  const list = friends.filter((f) => !q || `${f.name} ${f.handle}`.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR')));
  const toggle = (handle: string) => setPicked((s) => (s.includes(handle) ? s.filter((x) => x !== handle) : full ? s : [...s, handle]));

  const send = async () => {
    setSending(true);
    // Sahte mod ad listesiyle çalışır.
    const recipients = isSupabaseConfigured ? picked : friends.filter((f) => picked.includes(f.handle)).map((f) => f.name);
    const r = await create(p.id, recipients);
    setSending(false);
    if (!r.id) return Alert.alert(t('duels.sendFailed'), r.error === 'rateLimited' ? t('auth.rateLimited') : undefined);
    router.dismissTo('/duellolar');
    router.push({ pathname: '/duel/[id]', params: { id: r.id } });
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
        {friends.length ? (
          <>
            <TextField label={t('duels.search')} leadingIcon="search" placeholder={t('duels.searchPlaceholder')} value={q} onChangeText={setQ} autoCapitalize="none" />
            <Text variant="label/s" color={full ? 'game/invalid' : 'text/secondary'} accessibilityLiveRegion="polite">
              {full ? t('duels.maxReached', { max: MAX_DUEL_FRIENDS }) : t('duels.selected', { count: picked.length, max: MAX_DUEL_FRIENDS })}
            </Text>
          </>
        ) : (
          <>
            <Text variant="body/m" color="text/secondary">
              {t('duels.noFriends')}
            </Text>
            <Button kind="outline" label={t('friends.addTitle')} leadingIcon="user-add" onPress={() => router.push('/friends/add')} />
          </>
        )}
        <View style={styles.list}>
          {list.map((f) => {
            const sel = picked.includes(f.handle);
            return (
              <MemberRow
                key={f.handle}
                name={f.name}
                meta={`@${f.handle}`}
                avatarUri={avatarUrl(f.avatarPath)}
                action={{ icon: sel ? 'check-circle' : 'circle', label: t('duels.select', { name: f.name }), color: sel ? 'brand/primary' : 'text/disabled', onPress: () => toggle(f.handle) }}
              />
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button label={t('duels.sendTo', { count: picked.length })} leadingIcon="send" disabled={!picked.length || sending} onPress={() => void send()} />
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
