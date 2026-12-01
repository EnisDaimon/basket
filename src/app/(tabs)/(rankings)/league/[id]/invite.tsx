import * as Clipboard from 'expo-clipboard';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { MemberRow } from '@/components/cards/list-rows';
import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { Text } from '@/components/ui/text';
import { FRIENDS, LEAGUES } from '@/data/mock-rankings';
import { inviteFriendToLeague, inviteLink, leagueInviteCode, useLeague, useLeagueCandidates } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/** C5 · Lig daveti: QR göster, davet linki (basket.app/l/<kod>), arkadaş listesinden davet (kurucu). */
export default function Invite() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const live = isSupabaseConfigured;
  const mock = LEAGUES.find((l) => l.id === id);
  const real = useLeague(id, live);
  const [code, setCode] = useState<string | undefined>(live ? undefined : mock?.inviteCode);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [invited, setInvited] = useState<Record<string, boolean>>(Object.fromEntries(FRIENDS.map((f) => [f.name, f.invited])));

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    void leagueInviteCode(id).then((res) => {
      if (cancelled) return;
      if (res.data) setCode(res.data);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [id, live]);

  const leagueName = live ? real.league?.name : mock?.name;
  if ((!live && !mock) || failed) return <Redirect href="/siralama?scope=leagues" />;
  if (!code || !leagueName) {
    return (
      <Screen header={<NavBar title={t('rankings.inviteTitle')} backIcon="close" />}>
        <ActivityIndicator color={colors['brand/primary']} />
      </Screen>
    );
  }
  const link = inviteLink(code);

  return (
    <Screen header={<NavBar title={t('rankings.inviteTitle')} backIcon="close" />}>
      <Card kind="row" style={styles.qrCard}>
        {/* QR her temada siyah-beyaz kalır. */}
        <View style={styles.qrBg}>
          <QRCode value={`https://${link}`} size={168} color="#0F172A" backgroundColor="#FFFFFF" />
        </View>
        <Text variant="body/s" color="text/tertiary">
          {t('rankings.qrCaption')}
        </Text>
      </Card>

      <View style={styles.gap6}>
        <Text variant="label/s" color="text/secondary">
          {t('rankings.inviteLink')}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('rankings.copy')}: ${link}`}
          onPress={async () => {
            await Clipboard.setStringAsync(`https://${link}`);
            setCopied(true);
          }}
          style={[styles.link, { backgroundColor: colors['surface/raised'], borderColor: colors['border/subtle'] }]}>
          <Icon name="link" size={20} color="text/tertiary" />
          <Text variant="body/m" style={styles.flex}>
            {link}
          </Text>
          <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? 'state/success' : 'text/primary'} />
        </Pressable>
        {copied ? (
          <Text variant="body/s" color="state/success" accessibilityLiveRegion="polite">
            {t('rankings.copied')}
          </Text>
        ) : null}
      </View>

      <Button
        label={t('rankings.shareLink')}
        leadingIcon="share"
        onPress={() => void Share.share({ message: t('rankings.shareMessage', { name: leagueName, link: `https://${link}` }) })}
      />

      {/* Arkadaşa doğrudan davet yalnızca kurucuda (invite_friend_to_league); üyeler link ve QR paylaşır. */}
      {!live || real.league?.owned ? (
        <View style={styles.gap6}>
          <SectionHeader title={t('rankings.friends')} />
          {live ? (
            <LiveFriends leagueId={id} />
          ) : (
            FRIENDS.map((f) => (
              <MemberRow
                key={f.name}
                name={f.name}
                meta={invited[f.name] ? t('rankings.invited') : f.handle}
                action={
                  invited[f.name]
                    ? { icon: 'check', label: t('rankings.invited'), color: 'state/success', onPress: () => {} }
                    : { icon: 'add', label: t('rankings.inviteFriend', { name: f.name }), color: 'text/primary', onPress: () => setInvited((s) => ({ ...s, [f.name]: true })) }
                }
              />
            ))
          )}
        </View>
      ) : null}
    </Screen>
  );
}

/** Kurucunun lige üye olmayan arkadaşları: dokununca davet gider (bildirim + Ligler sekmesinde davet). */
function LiveFriends({ leagueId }: { leagueId: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { candidates, error, reload } = useLeagueCandidates(leagueId, true);
  const [sending, setSending] = useState<string>();
  const [failed, setFailed] = useState(false);

  if (error) {
    return (
      <Text variant="body/s" color="game/invalid">
        {t('rankings.inviteFailed')}
      </Text>
    );
  }
  if (!candidates) return <ActivityIndicator color={colors['brand/primary']} />;
  if (!candidates.length) {
    return (
      <View style={styles.gap6}>
        <Text variant="body/s" color="text/tertiary">
          {t('rankings.noFriendsToInvite')}
        </Text>
        <Button kind="outline" label={t('rankings.addFriends')} leadingIcon="user-add" onPress={() => router.push('/friends/add')} />
      </View>
    );
  }

  const invite = async (username: string) => {
    setSending(username);
    setFailed(false);
    const res = await inviteFriendToLeague(leagueId, username);
    setSending(undefined);
    if (res.error) setFailed(true);
    reload();
  };

  return (
    <>
      {candidates.map((f) => (
        <MemberRow
          key={f.username}
          name={f.name}
          meta={f.invited ? t('rankings.invited') : `@${f.username}`}
          metaColor={f.invited ? 'state/success' : undefined}
          action={
            f.invited
              ? { icon: 'check', label: t('rankings.invited'), color: 'state/success', onPress: () => {} }
              : {
                  icon: sending === f.username ? 'loader' : 'add',
                  label: t('rankings.inviteFriend', { name: f.name }),
                  color: 'text/primary',
                  onPress: () => void (sending ? undefined : invite(f.username)),
                }
          }
        />
      ))}
      {failed ? (
        <Text variant="body/s" color="game/invalid" accessibilityLiveRegion="polite">
          {t('rankings.inviteFailed')}
        </Text>
      ) : (
        <Text variant="body/s" color="text/tertiary">
          {t('rankings.inviteNotice')}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap6: { gap: 6 },
  qrCard: { alignItems: 'center', gap: 12, paddingTop: 20, paddingBottom: 16 },
  qrBg: { backgroundColor: '#FFFFFF', padding: 8 },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderWidth: 1 },
});
