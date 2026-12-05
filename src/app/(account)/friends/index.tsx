import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { MemberRow } from '@/components/cards/list-rows';
import { RequestRow } from '@/components/cards/profile-parts';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentControl } from '@/components/ui/segment-control';
import { useFriends, useFriendsRefresh } from '@/features/friends/friend-store';
import { avatarUrl } from '@/features/friends/social-service';
import { useDemoEmpty } from '@/features/system/system-store';
import { useTheme } from '@/theme/theme-provider';

type Tab = 'friends' | 'requests';

/** ?tab=friends|requests (bildirimden gelişte istekler). */
export default function FriendsRoute() {
  const { tab } = useLocalSearchParams<{ tab?: Tab }>();
  return <Friends key={tab ?? 'default'} initialTab={tab ?? 'friends'} />;
}

/** E4 · Arkadaşlar: liste + gelen/gönderilen istekler. */
function Friends({ initialTab }: { initialTab: Tab }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const store = useFriends();
  useFriendsRefresh();
  const empty = useDemoEmpty();
  const { incoming, sent, accept, decline, cancel } = store;
  const friends = empty ? [] : store.friends;
  const friendCount = empty ? 0 : store.friendCount;
  const [tab, setTab] = useState<Tab>(initialTab);
  const openPlayer = (handle: string) => router.push({ pathname: '/(account)/player/[handle]', params: { handle } });

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('friends.title')} action={{ icon: 'user-add', label: t('friends.addTitle'), onPress: () => router.push('/friends/add') }} />
      <ScrollView contentContainerStyle={styles.content}>
        <SegmentControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'friends', label: t('friends.tabFriends', { count: friendCount }) },
            { value: 'requests', label: t('friends.tabRequests', { count: incoming.length }) },
          ]}
        />
        {tab === 'friends' && !friends.length ? (
          <>
            <EmptyState icon="user-add" title={t('system.emptyFriendsTitle')} body={t('system.emptyFriendsBody')} />
            <Button label={t('friends.addTitle')} leadingIcon="user-add" onPress={() => router.push('/friends/add')} />
          </>
        ) : tab === 'friends' ? (
          <View style={styles.gap8}>
            {friends.map((f) => (
              <MemberRow
                key={f.handle}
                name={f.name}
                meta={`@${f.handle}`}
                avatarUri={avatarUrl(f.avatarPath)}
                onPress={() => openPlayer(f.handle)}
                action={{ icon: 'sword', label: `${t('profile.duel')}: ${f.name}`, color: 'text/primary', onPress: () => router.push({ pathname: '/duel/send', params: { friend: f.handle } }) }}
              />
            ))}
          </View>
        ) : (
          <>
            {incoming.length ? (
              <View style={styles.gap8}>
                <SectionHeader title={t('friends.incoming')} />
                {incoming.map((r) => (
                  <RequestRow
                    key={r.handle}
                    name={r.name}
                    meta={r.meta}
                    acceptLabel={t('friends.accept', { name: r.name })}
                    declineLabel={t('friends.decline', { name: r.name })}
                    onAccept={() => void accept(r.handle)}
                    onDecline={() => void decline(r.handle)}
                  />
                ))}
              </View>
            ) : null}
            {sent.length ? (
              <View style={styles.gap8}>
                <SectionHeader title={t('friends.sent')} />
                {sent.map((r) => (
                  <MemberRow
                    key={r.handle}
                    name={r.name}
                    meta={t('friends.waiting')}
                    action={{ icon: 'close', label: t('friends.cancel', { name: r.name }), onPress: () => void cancel(r.handle) }}
                  />
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 20, paddingBottom: 32 },
  gap8: { gap: 8 },
});
