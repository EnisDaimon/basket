import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { Text } from '@/components/ui/text';
import { ToggleRow } from '@/components/ui/toggle';
import { useSettings, useSettingsLoad, type NotificationKey } from '@/features/settings/settings-store';

const GROUPS: { title: string; items: { key: NotificationKey; label: string; desc?: string }[] }[] = [
  {
    title: 'settings.groupDuels',
    items: [
      { key: 'duelIncoming', label: 'settings.nDuelIncoming', desc: 'settings.nDuelIncomingDesc' },
      { key: 'duelResult', label: 'settings.nDuelResult', desc: 'settings.nDuelResultDesc' },
      { key: 'friendRequest', label: 'settings.nFriendRequest' },
    ],
  },
  {
    title: 'settings.groupRankings',
    items: [
      { key: 'leagueInvite', label: 'settings.nLeagueInvite' },
      { key: 'leaguePassed', label: 'settings.nLeaguePassed' },
      { key: 'regionalChange', label: 'settings.nRegional', desc: 'settings.nRegionalDesc' },
    ],
  },
];

/** E8 · Bildirim tercihleri (tür bazında). */
export default function Notifications() {
  const { t } = useTranslation();
  const { notifications, setNotification } = useSettings();
  useSettingsLoad();
  return (
    <Screen header={<NavBar title={t('settings.notificationsTitle')} />} contentGap={24}>
      <Text variant="body/m" color="text/secondary">
        {t('settings.notificationsIntro')}
      </Text>
      {GROUPS.map((g) => (
        <View key={g.title} style={styles.gap8}>
          <SectionHeader title={t(g.title)} />
          {g.items.map((i) => (
            <ToggleRow key={i.key} label={t(i.label)} description={i.desc ? t(i.desc) : undefined} value={notifications[i.key]} onChange={(v) => setNotification(i.key, v)} />
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({ gap8: { gap: 8 } });
