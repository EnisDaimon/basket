import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { ProfileHeader } from '@/components/cards/profile-parts';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { findPlayer, type PlayerProfile } from '@/data/mock-profile';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { useFriends } from '@/features/friends/friend-store';
import { avatarUrl, blockUser, fetchPlayerProfile, reportUser, type PlayerProfileData, type Relationship } from '@/features/friends/social-service';
import { scoreLabel } from '@/features/game/player-data';
import { Badges, BestScores, Totals } from '@/features/profile/profile-sections';
import { toBadge } from '@/features/rankings/rankings-service';
import { askNotificationsOnce } from '@/features/system/system-store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/** Sahte profil → ekran modeli. */
function fromMock(p: PlayerProfile, rel: Relationship): PlayerProfileData {
  return { username: p.handle, name: p.name, city: p.city, cityRank: p.cityRank ?? null, avatarPath: null, private: p.private, relationship: rel, canView: !p.private || rel === 'friend' };
}

/** E2 · Başka oyuncunun profili. Gizli profil + arkadaş değilse yalnızca kimlik görünür (docs/08 §6). */
export default function PlayerRoute() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { handle = '' } = useLocalSearchParams<{ handle: string }>();
  const live = isSupabaseConfigured;
  const friends = useFriends();
  const [remote, setRemote] = useState<PlayerProfileData | null>();
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    if (!live) return;
    let cancelled = false;
    void fetchPlayerProfile(handle).then((r) => {
      if (!cancelled) setRemote(r.error ? null : (r.data ?? null));
    });
    return () => {
      cancelled = true;
    };
  }, [handle, live]);
  useFocusEffect(load);

  const mock = live ? undefined : findPlayer(handle);
  const mockRel: Relationship = friends.friends.some((f) => f.handle === handle) ? 'friend' : friends.sent.some((f) => f.handle === handle) ? 'requested' : 'none';
  const player = live ? remote : mock ? fromMock(mock, mockRel) : null;

  if (player === undefined) {
    return (
      <Screen header={<NavBar title={t('profile.player')} />}>
        <ActivityIndicator color={colors['brand/primary']} />
      </Screen>
    );
  }
  if (player === null) {
    return (
      <Screen header={<NavBar title={t('profile.player')} />} contentGap={16}>
        <HeroIcon icon="user" />
        <Text variant="title/m">{t('profile.notFoundTitle')}</Text>
        <Text variant="body/m" color="text/secondary">
          {t('profile.notFoundBody')}
        </Text>
      </Screen>
    );
  }

  const rel = player.relationship;
  const totals = live ? player.totals : mock?.totals;
  const badges = live ? (player.badges ?? []).map(toBadge) : (mock?.badges ?? []);
  const bests: PlayerProfile['bests'] = live
    ? (player.bests ?? []).flatMap((b) => {
        const p = findAnyPlayable(b.challengeId);
        return p ? [{ id: b.challengeId, best: scoreLabel(p, b.best, t), attempts: b.attempts }] : [];
      })
    : (mock?.bests ?? []);

  /** Sunucu işlemi; ardından profili ve arkadaş listesini tazele. */
  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    const err = await fn();
    setBusy(false);
    if (err) Alert.alert(t('profile.actionFailed'));
    load();
  };

  const addFriend = () =>
    void act(async () => {
      const err = await friends.send({ name: player.name, handle: player.username });
      if (!err) askNotificationsOnce();
      return err;
    });

  const block = () =>
    Alert.alert(t('profile.blockConfirm', { name: player.name }), t('profile.blockBody'), [
      { text: t('settings.cancel'), style: 'cancel' },
      {
        text: t('profile.block'),
        style: 'destructive',
        onPress: async () => {
          if (live) {
            const r = await blockUser(player.username);
            if (r.error) return Alert.alert(t('profile.actionFailed'));
            void friends.refresh();
          }
          router.back();
        },
      },
    ]);

  const report = () => {
    const send = (reason: string) => async () => {
      if (live) {
        const r = await reportUser(player.username, reason);
        if (r.error) return Alert.alert(t(r.error === 'rateLimited' ? 'auth.rateLimited' : 'profile.actionFailed'));
      }
      Alert.alert(t('profile.reported'));
    };
    Alert.alert(t('profile.reportTitle'), undefined, [
      ...(['reasonName', 'reasonCheat', 'reasonAbuse', 'reasonOther'] as const).map((k) => ({ text: t(`profile.${k}`), onPress: send(t(`profile.${k}`)) })),
      { text: t('settings.cancel'), style: 'cancel' as const },
    ]);
  };

  const removeFriend = () =>
    Alert.alert(t('profile.removeFriendConfirm', { name: player.name }), undefined, [
      { text: t('settings.cancel'), style: 'cancel' },
      { text: t('profile.removeFriend'), style: 'destructive', onPress: () => void act(() => friends.remove(player.username)) },
    ]);

  const friendButton =
    rel === 'friend' ? (
      <Button kind="outline" fill label={t('profile.friendsBadge')} leadingIcon="check" onPress={removeFriend} />
    ) : rel === 'incoming' ? (
      <Button kind="secondary" fill disabled={busy} label={t('profile.acceptRequest')} leadingIcon="user-add" onPress={() => void act(() => friends.accept(player.username))} />
    ) : (
      <Button
        kind={rel === 'requested' ? 'outline' : 'secondary'}
        fill
        disabled={rel === 'requested' || busy}
        label={rel === 'requested' ? t('profile.requestSent') : t('profile.addFriend')}
        leadingIcon={rel === 'requested' ? 'check' : 'user-add'}
        onPress={addFriend}
      />
    );

  return (
    <Screen header={<NavBar title={t('profile.player')} />} contentGap={24}>
      <ProfileHeader
        name={player.name}
        handle={player.username}
        city={player.cityRank ? `${player.city} · #${player.cityRank}` : player.city}
        avatarUri={avatarUrl(player.avatarPath)}
        actions={
          <>
            {friendButton}
            {/* Düello alıcıları arkadaş listesinden seçilir (docs/07 §5.1). */}
            {rel === 'friend' || !live ? (
              <Button kind="outline" fill label={t('profile.duel')} leadingIcon="sword" onPress={() => router.push({ pathname: '/duel/send', params: { friend: player.username } })} />
            ) : null}
          </>
        }
      />
      {!player.canView ? (
        <Card kind="row" style={styles.private}>
          <HeroIcon icon="lock" />
          <Text variant="title/m">{t('profile.privateTitle')}</Text>
          <Text variant="body/m" color="text/secondary" style={styles.center}>
            {t('profile.privateBody')}
          </Text>
        </Card>
      ) : (
        <>
          {totals ? <Totals totals={totals} /> : null}
          <Badges badges={badges} />
          <BestScores bests={bests} />
        </>
      )}
      <View style={styles.links}>
        <Button kind="text" label={t('profile.block')} onPress={block} />
        <Button kind="text" label={t('profile.report')} onPress={report} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  private: { alignItems: 'center', gap: 12, paddingVertical: 32, paddingHorizontal: 24 },
  center: { textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
});
