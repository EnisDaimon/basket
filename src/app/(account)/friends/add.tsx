import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Share, StyleSheet, View } from 'react-native';

import { MemberRow, SettingsRow } from '@/components/cards/list-rows';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { INVITE_LINK, SEARCHABLE } from '@/data/mock-profile';
import { useFriends } from '@/features/friends/friend-store';
import { avatarUrl, inviteUrl, myInviteCode, searchPlayers, type SearchRow } from '@/features/friends/social-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { askNotificationsOnce } from '@/features/system/system-store';

const norm = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/^@/, '');


/** E5 · Arkadaş ekle: kullanıcı adıyla arama (gizli profiller çıkmaz), QR, davet linki. */
export default function AddFriend() {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const { sent, friends, send } = useFriends();
  const query = norm(q.trim());
  const live = isSupabaseConfigured;
  // Sonuç hangi sorgu için geldiyse onunla saklanır; yazarken eski sonuç gösterilmez.
  const [found, setFound] = useState<{ q: string; rows: SearchRow[] }>();
  const remote = found?.q === query ? found.rows : undefined;
  const [link, setLink] = useState(live ? undefined : INVITE_LINK);

  // Arama sunucuda; gizli profiller ve engel ilişkisi olanlar sonuçta çıkmaz (docs/08 §6). 300 ms bekleyip arar.
  useEffect(() => {
    if (!live || query.length < 2) return;
    let cancelled = false;
    const id = setTimeout(() => {
      void searchPlayers(query).then((r) => {
        if (!cancelled) setFound({ q: query, rows: r.data ?? [] });
      });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [query, live]);

  useEffect(() => {
    if (!live) return;
    void myInviteCode().then((r) => r.data && setLink(inviteUrl(r.data)));
  }, [live]);

  const results = live
    ? (remote ?? []).map((p) => ({ name: p.name, handle: p.username, city: p.city, avatarUri: avatarUrl(p.avatarPath) }))
    : query
      ? SEARCHABLE.filter((p) => !p.private && (norm(p.handle).includes(query) || norm(p.name).includes(query)))
      : [];

  return (
    <Screen header={<NavBar title={t('friends.addTitle')} />} contentGap={20}>
      <TextField
        label={t('friends.searchLabel')}
        leadingIcon="search"
        value={q}
        onChangeText={setQ}
        autoCapitalize="none"
        autoCorrect={false}
        helper={t('friends.searchHelper')}
      />
      {query && (!live || remote) ? (
        <View style={styles.gap8}>
          {results.length ? (
            results.map((p) => {
              const isFriend = friends.some((f) => f.handle === p.handle);
              const requested = sent.some((f) => f.handle === p.handle);
              return (
                <MemberRow
                  key={p.handle}
                  name={p.name}
                  meta={`@${p.handle} · ${p.city}`}
                  avatarUri={'avatarUri' in p ? p.avatarUri : undefined}
                  onPress={() => router.push({ pathname: '/(account)/player/[handle]', params: { handle: p.handle } })}
                  action={
                    isFriend
                      ? undefined
                      : requested
                        ? { icon: 'check', label: t('friends.requested'), color: 'state/success', onPress: () => {} }
                        : { icon: 'user-add', label: t('friends.sendRequest', { name: p.name }), color: 'text/primary', onPress: () => {
                              void send({ name: p.name, handle: p.handle });
                              askNotificationsOnce();
                            } }
                  }
                />
              );
            })
          ) : (
            <Text variant="body/m" color="text/tertiary">
              {t('friends.noResults')}
            </Text>
          )}
        </View>
      ) : null}
      <View style={styles.gap8}>
        <SectionHeader title={t('friends.otherWays')} />
        <SettingsRow icon="qr-code" label={t('friends.showQr')} onPress={() => router.push('/friends/my-qr')} />
        <SettingsRow icon="qr-scan" label={t('friends.scanQr')} onPress={() => router.push('/friends/scan')} />
        <SettingsRow icon="share" label={t('friends.shareInvite')} chevron={false} onPress={() => {
            if (link) void Share.share({ message: t('friends.inviteMessage', { link }) });
          }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap8: { gap: 8 },
});
