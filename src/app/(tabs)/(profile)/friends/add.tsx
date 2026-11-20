import { router } from 'expo-router';
import { useState } from 'react';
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
import { askNotificationsOnce } from '@/features/system/system-store';

const norm = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/^@/, '');


/** E5 · Arkadaş ekle: kullanıcı adıyla arama (gizli profiller çıkmaz), QR, davet linki. */
export default function AddFriend() {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const { sent, friends, send } = useFriends();
  const query = norm(q.trim());
  // TODO(supabase): arama sunucuda; gizli profiller sorguda filtrelenir (docs/08 §6).
  const results = query ? SEARCHABLE.filter((p) => !p.private && (norm(p.handle).includes(query) || norm(p.name).includes(query))) : [];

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
      {query ? (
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
                  onPress={() => router.push({ pathname: '/player/[handle]', params: { handle: p.handle } })}
                  action={
                    isFriend
                      ? undefined
                      : requested
                        ? { icon: 'check', label: t('friends.requested'), color: 'state/success', onPress: () => {} }
                        : { icon: 'user-add', label: t('friends.sendRequest', { name: p.name }), color: 'text/primary', onPress: () => {
                              send({ name: p.name, handle: p.handle });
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
        <SettingsRow icon="share" label={t('friends.shareInvite')} chevron={false} onPress={() => void Share.share({ message: t('friends.inviteMessage', { link: INVITE_LINK }) })} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap8: { gap: 8 },
});
