import { Linking, Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { SUBSCRIPTION } from '@/data/mock-profile';

const MANAGE_URL = Platform.select({ ios: 'https://apps.apple.com/account/subscriptions', default: 'https://play.google.com/store/account/subscriptions' });

/** E11 · Abonelik: mevcut plan, yenilenme tarihi, mağazada yönet. Fiyat gösterilmez (TODO(karar): fiyatlar). */
export default function Subscription() {
  const { t } = useTranslation();
  const store = Platform.OS === 'ios' ? 'App Store' : 'Google Play';
  const renews = SUBSCRIPTION.renewsAt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Screen header={<NavBar title={t('settings.subTitle')} />} contentGap={20}>
      <Card style={styles.plan}>
        <View style={styles.row}>
          <Icon name="crown" size={28} color="rank/gold" />
          <Text variant="title/l" style={styles.flex}>
            {t('settings.premium')}
          </Text>
          <Tag label={SUBSCRIPTION.plan === 'yearly' ? t('settings.yearlyPlan') : t('settings.monthlyPlan')} kind="brand" />
        </View>
        <Text variant="body/m" color="text/secondary">
          {t('settings.renews', { date: renews })}
        </Text>
        <View style={styles.gap10}>
          {['benefit1', 'benefit2'].map((k) => (
            <View key={k} style={styles.row}>
              <Icon name="check" size={18} color="state/success" />
              <Text variant="body/m" style={styles.flex}>
                {t(`settings.${k}`)}
              </Text>
            </View>
          ))}
        </View>
      </Card>
      <Button kind="outline" label={t('settings.manage', { store })} trailingIcon="arrow-right" onPress={() => void Linking.openURL(MANAGE_URL)} />
      <Text variant="body/s" color="text/tertiary">
        {t('settings.subNote')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap10: { gap: 10 },
  plan: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
