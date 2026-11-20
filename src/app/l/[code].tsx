import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { askNotificationsOnce } from '@/features/system/system-store';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { StatBox } from '@/components/ui/stat-box';
import { Text } from '@/components/ui/text';
import { LEAGUE_MAX_MEMBERS, previewInvite } from '@/data/mock-rankings';
import { useTheme } from '@/theme/theme-provider';

/**
 * C7 · Davetle lige katılma onayı. Derin bağlantı: basket.app/l/<kod> (docs/03 §2).
 * TODO: kayıt olmadan gelen kullanıcı için kayıt sonrası bu ekrana dönüş (A-1, 5. adım).
 */
export default function JoinLeague() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  const inv = previewInvite(code);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/siralama'));

  return (
    <Screen
      gutter={24}
      contentGap={20}
      header={<NavBar backIcon="close" bare onBack={close} />}
      footer={
        <>
          <Button label={t('rankings.join')} disabled={inv.full} onPress={() => {
              router.replace('/siralama');
              askNotificationsOnce();
            }} />
          <Button kind="text" label={inv.full ? t('rankings.close') : t('rankings.notNow')} style={styles.center} onPress={close} />
        </>
      }>
      <HeroIcon icon="group" />
      <View style={styles.gap8}>
        <Text variant="label/s" color="brand/primary">
          {t('rankings.joinEyebrow')}
        </Text>
        <Text variant="display" accessibilityRole="header">
          {inv.name}
        </Text>
        <Text variant="body/m" color="text/secondary">
          {t('rankings.joinBody', { owner: inv.owner })}
        </Text>
      </View>
      <View style={styles.stats}>
        <StatBox label={t('rankings.memberCount')} value={`${inv.members}/${LEAGUE_MAX_MEMBERS}`} />
        <StatBox label={t('rankings.founder')} value={inv.owner} />
      </View>
      {inv.full ? (
        <View style={[styles.full, { backgroundColor: colors['brand/primary-subtle'], borderColor: colors['game/invalid'] }]} accessibilityLiveRegion="polite">
          <Icon name="warning" size={20} color="game/invalid" />
          <Text variant="body/m" style={styles.flex}>
            {t('rankings.full')}
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignSelf: 'center' },
  gap8: { gap: 8 },
  stats: { flexDirection: 'row', gap: 8 },
  full: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderWidth: 1 },
});
