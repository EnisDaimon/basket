import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MemberRow, SettingsRow } from '@/components/cards/list-rows';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { Text } from '@/components/ui/text';
import { LEAGUE_MEMBERS, LEAGUES, PENDING_INVITES } from '@/data/mock-rankings';

/**
 * C6 · Lig ayarları. Kurucu: yeniden adlandır, linki yenile, üye çıkar, davet iptali, ligi sil.
 * Üye: yalnızca ligden ayrıl (docs/03 C-4). TODO: onay diyalogları ve sunucu çağrıları.
 */
export default function LeagueSettings() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const league = LEAGUES.find((l) => l.id === id);
  const [members, setMembers] = useState(LEAGUE_MEMBERS);
  const [invites, setInvites] = useState(PENDING_INVITES);
  if (!league) return <Redirect href="/siralama" />;

  if (!league.ownedByMe) {
    return (
      <Screen header={<NavBar title={t('rankings.settings')} />}>
        <SettingsRow icon="logout" label={t('rankings.leaveLeague')} destructive chevron={false} onPress={() => router.dismissTo('/siralama')} />
      </Screen>
    );
  }

  return (
    <Screen header={<NavBar title={t('rankings.settings')} />} contentGap={20}>
      <View>
        <SettingsRow icon="edit" label={t('rankings.rename')} value={league.name} onPress={() => {}} />
        <SettingsRow icon="refresh" label={t('rankings.refreshLink')} chevron={false} onPress={() => {}} />
      </View>
      <View style={styles.gap6}>
        <SectionHeader title={t('rankings.members', { count: league.members })} />
        {members.map((m) => (
          <MemberRow
            key={m.handle}
            name={m.name}
            meta={m.handle}
            role={m.role ? t('rankings.owner') : undefined}
            action={m.role ? undefined : { icon: 'close', label: t('rankings.removeMember', { name: m.name }), onPress: () => setMembers((l) => l.filter((x) => x !== m)) }}
          />
        ))}
      </View>
      {invites.length ? (
        <View style={styles.gap6}>
          <SectionHeader title={t('rankings.pendingInvites', { count: invites.length })} />
          {invites.map((i) => (
            <MemberRow
              key={i.name}
              name={i.name}
              meta={t('rankings.invitedAgo', { count: i.meta })}
              action={{ icon: 'close', label: t('rankings.cancelInvite', { name: i.name }), onPress: () => setInvites((l) => l.filter((x) => x !== i)) }}
            />
          ))}
          <Text variant="body/s" color="text/tertiary">
            {t('rankings.cancelHint')}
          </Text>
        </View>
      ) : null}
      <SettingsRow icon="delete" label={t('rankings.deleteLeague')} destructive chevron={false} onPress={() => {}} />
    </Screen>
  );
}

const styles = StyleSheet.create({ gap6: { gap: 6 } });
