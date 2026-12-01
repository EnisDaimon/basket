import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { MemberRow, SettingsRow } from '@/components/cards/list-rows';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { LEAGUE_MEMBERS, LEAGUES, PENDING_INVITES } from '@/data/mock-rankings';
import {
  cancelLeagueFriendInvite,
  daysSince,
  deleteLeague,
  leaveLeague,
  refreshLeagueInvite,
  removeLeagueMember,
  renameLeague,
  useLeague,
  useLeagueCandidates,
  type LeagueMember,
  type RankError,
} from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

const MOCK_MEMBERS: LeagueMember[] = LEAGUE_MEMBERS.map((m, i) => ({ userId: String(i), name: m.name, username: m.handle.slice(1), role: m.role ?? 'member', isMe: m.role === 'owner' }));

/**
 * C6 · Lig ayarları. Kurucu: yeniden adlandır, linki yenile, üye çıkar, ligi sil.
 * Üye: yalnızca ligden ayrıl (docs/03 C-4). Geri alınamaz işlemler onay ister.
 */
export default function LeagueSettings() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const live = isSupabaseConfigured;
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const real = useLeague(id, live);
  // Bekleyen davetler yalnızca kurucuya; üyede sunucu reddeder, o yüzden istek atılmaz.
  const candidates = useLeagueCandidates(id, live && !!real.league?.owned);
  const mock = LEAGUES.find((l) => l.id === id);
  const [mockMembers, setMockMembers] = useState(MOCK_MEMBERS);
  const [invites, setInvites] = useState(PENDING_INVITES);
  const [renaming, setRenaming] = useState<string>();
  const [busy, setBusy] = useState(false);

  if ((live && real.error) || (!live && !mock)) return <Redirect href="/siralama?scope=leagues" />;
  const league = live ? real.league : mock && { id, name: mock.name, owned: mock.ownedByMe, owner: mock.owner, members: mockMembers };
  if (!league) {
    return (
      <Screen header={<NavBar title={t('rankings.settings')} />}>
        <ActivityIndicator color={colors['brand/primary']} />
      </Screen>
    );
  }

  const pending = live
    ? league.owned
      ? (candidates.candidates ?? [])
          .filter((c) => c.invited)
          .map((c) => ({
            key: c.username,
            name: c.name,
            days: daysSince(c.invitedAt),
            cancel: () => void run(() => cancelLeagueFriendInvite(id, c.username), () => candidates.reload()),
          }))
      : []
    : invites.map((i) => ({ key: i.name, name: i.name, days: i.meta, cancel: () => setInvites((l) => l.filter((x) => x !== i)) }));

  /** Sunucu işlemi; başarılıysa then() çalışır, değilse hata gösterilir. Sahte modda doğrudan then(). */
  const run = async (op: () => Promise<{ error?: RankError }>, then: () => void) => {
    if (!live) return then();
    setBusy(true);
    const res = await op();
    setBusy(false);
    if (res.error) Alert.alert(t('rankings.actionFailed'));
    else then();
  };

  const confirm = (title: string, body: string | undefined, destructive: boolean, onOk: () => void) =>
    Alert.alert(title, body, [
      { text: t('rankings.cancel'), style: 'cancel' },
      { text: t('rankings.confirm'), style: destructive ? 'destructive' : 'default', onPress: onOk },
    ]);

  const toList = () => router.dismissTo('/siralama?scope=leagues');

  if (!league.owned) {
    return (
      <Screen header={<NavBar title={t('rankings.settings')} />}>
        <SettingsRow
          icon="logout"
          label={t('rankings.leaveLeague')}
          destructive
          chevron={false}
          onPress={() => confirm(t('rankings.leaveConfirmTitle'), t('rankings.leaveConfirmBody', { name: league.name }), true, () => void run(() => leaveLeague(id), toList))}
        />
      </Screen>
    );
  }

  const saveName = () => {
    const name = renaming?.trim();
    if (!name) return;
    void run(() => renameLeague(id, name), () => {
      setRenaming(undefined);
      real.reload();
    });
  };

  return (
    <Screen header={<NavBar title={t('rankings.settings')} />} contentGap={20}>
      <View>
        {renaming != null ? (
          <View style={styles.rename}>
            <TextField label={t('rankings.renameTitle')} value={renaming} onChangeText={setRenaming} autoFocus maxLength={30} returnKeyType="done" onSubmitEditing={saveName} />
            <View style={styles.row}>
              <Button kind="outline" label={t('rankings.cancel')} fill onPress={() => setRenaming(undefined)} />
              <Button label={t('rankings.save')} fill disabled={busy || !renaming.trim()} onPress={saveName} />
            </View>
          </View>
        ) : (
          <SettingsRow icon="edit" label={t('rankings.rename')} value={league.name} onPress={() => setRenaming(league.name)} />
        )}
        <SettingsRow
          icon="refresh"
          label={t('rankings.refreshLink')}
          chevron={false}
          onPress={() => confirm(t('rankings.refreshConfirmTitle'), t('rankings.refreshConfirmBody'), false, () => void run(() => refreshLeagueInvite(id), () => router.push({ pathname: '/league/[id]/invite', params: { id } })))}
        />
      </View>
      <View style={styles.gap6}>
        <SectionHeader title={t('rankings.members', { count: league.members.length })} />
        {league.members.map((m) => (
          <MemberRow
            key={m.userId}
            me={m.isMe}
            name={m.isMe ? t('rankings.you', { name: m.name }) : m.name}
            meta={`@${m.username}`}
            role={m.role === 'owner' ? t('rankings.owner') : undefined}
            action={
              m.role === 'owner'
                ? undefined
                : {
                    icon: 'close',
                    label: t('rankings.removeMember', { name: m.name }),
                    onPress: () =>
                      confirm(t('rankings.removeConfirmTitle', { name: m.name }), undefined, true, () =>
                        void run(
                          () => removeLeagueMember(id, m.userId),
                          () => (live ? real.reload() : setMockMembers((l) => l.filter((x) => x !== m))),
                        ),
                      ),
                  }
            }
          />
        ))}
      </View>
      {/* Kurucunun arkadaşlarına gönderdiği, henüz kabul edilmemiş davetler (C6). */}
      {pending.length ? (
        <View style={styles.gap6}>
          <SectionHeader title={t('rankings.pendingInvites', { count: pending.length })} />
          {pending.map((i) => (
            <MemberRow
              key={i.key}
              name={i.name}
              meta={t('rankings.invitedAgo', { count: i.days })}
              action={{ icon: 'close', label: t('rankings.cancelInvite', { name: i.name }), onPress: i.cancel }}
            />
          ))}
          <Text variant="body/s" color="text/tertiary">
            {t('rankings.cancelHint')}
          </Text>
        </View>
      ) : null}
      <SettingsRow
        icon="delete"
        label={t('rankings.deleteLeague')}
        destructive
        chevron={false}
        onPress={() => confirm(t('rankings.deleteConfirmTitle'), t('rankings.deleteConfirmBody', { name: league.name }), true, () => void run(() => deleteLeague(id), toList))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap6: { gap: 6 },
  rename: { gap: 10, paddingVertical: 8 },
  row: { flexDirection: 'row', gap: 12 },
});
