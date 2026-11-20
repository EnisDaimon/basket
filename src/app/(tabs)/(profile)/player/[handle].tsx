import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';

import { ProfileHeader } from '@/components/cards/profile-parts';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { findPlayer } from '@/data/mock-profile';
import { useFriends } from '@/features/friends/friend-store';
import { askNotificationsOnce } from '@/features/system/system-store';

import { Badges, BestScores, Totals } from '@/features/profile/profile-sections';

/** E2 · Başka oyuncunun profili. Gizli profil + arkadaş değilse yalnızca kimlik görünür. */
export default function PlayerRoute() {
  const { t } = useTranslation();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const player = findPlayer(handle);
  const isFriend = useFriends((s) => s.friends.some((f) => f.handle === handle));
  const requested = useFriends((s) => s.sent.some((f) => f.handle === handle));
  const send = useFriends((s) => s.send);
  if (!player) return <Redirect href="/profil" />;
  const hidden = player.private && !isFriend;

  const confirm = (title: string) =>
    Alert.alert(title, undefined, [
      { text: t('settings.cancel'), style: 'cancel' },
      // TODO(supabase): blocks / reports tablosu.
      { text: title, style: 'destructive', onPress: () => router.back() },
    ]);

  return (
    <Screen header={<NavBar title={t('profile.player')} />} contentGap={24}>
      <ProfileHeader
        name={player.name}
        handle={player.handle}
        city={player.cityRank ? `${player.city} · #${player.cityRank}` : player.city}
        actions={
          <>
            {isFriend ? null : (
              <Button
                kind={requested ? 'outline' : 'secondary'}
                fill
                disabled={requested}
                label={requested ? t('profile.requestSent') : t('profile.addFriend')}
                leadingIcon={requested ? 'check' : 'user-add'}
                onPress={() => {
                  send({ name: player.name, handle: player.handle });
                  askNotificationsOnce();
                }}
              />
            )}
            <Button kind="outline" fill label={t('profile.duel')} leadingIcon="sword" onPress={() => router.push('/duel/send')} />
          </>
        }
      />
      {hidden ? (
        <Card kind="row" style={styles.private}>
          <HeroIcon icon="lock" />
          <Text variant="title/m">{t('profile.privateTitle')}</Text>
          <Text variant="body/m" color="text/secondary" style={styles.center}>
            {t('profile.privateBody')}
          </Text>
        </Card>
      ) : (
        <>
          <Totals totals={player.totals} />
          <Badges badges={player.badges} />
          <BestScores bests={player.bests} />
        </>
      )}
      <View style={styles.links}>
        <Button kind="text" label={t('profile.block')} onPress={() => confirm(t('profile.block'))} />
        <Button kind="text" label={t('profile.report')} onPress={() => confirm(t('profile.report'))} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  private: { alignItems: 'center', gap: 12, paddingVertical: 32, paddingHorizontal: 24 },
  center: { textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
});
