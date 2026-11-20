import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { useSystem } from '@/features/system/system-store';

/** F2 · Bildirim izni gerekçesi (sistem penceresinden önce). */
export default function NotificationPermission() {
  const { t } = useTranslation();
  const set = useSystem((s) => s.set);
  const allow = () => {
    // TODO: expo-notifications requestPermissionsAsync() + push token kaydı (Supabase).
    set({ notificationsGranted: true });
    router.back();
  };
  return (
    <Screen
      gutter={24}
      contentGap={16}
      header={<NavBar backIcon="close" bare />}
      footer={
        <>
          <Button label={t('system.notifAllow')} onPress={allow} />
          <Button kind="text" label={t('system.notNow')} style={styles.center} onPress={() => router.back()} />
        </>
      }>
      <HeroIcon icon="bell" />
      <Text variant="title/l" accessibilityRole="header">
        {t('system.notifTitle')}
      </Text>
      <Text variant="body/m" color="text/secondary">
        {t('system.notifBody')}
      </Text>
      <Text variant="body/s" color="text/tertiary">
        {t('system.notifNote')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({ center: { alignSelf: 'center' } });
