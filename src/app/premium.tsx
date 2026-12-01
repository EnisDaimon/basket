import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { usePremium, type Plan, type PremiumReason } from '@/features/premium/premium-store';
import { useTheme } from '@/theme/theme-provider';

// TODO(karar): fiyatlar (docs/README açık kararlar). Mağaza fiyatı gelene kadar "₺—".
const PRICE = '₺—';

/** F1 · Premium (paywall). ?reason=league|custom|settings&next=<rota>: satın alınca hedefe devam edilir. */
export default function Paywall() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { reason, next } = useLocalSearchParams<{ reason?: PremiumReason; next?: string }>();
  const { purchase, restore } = usePremium();
  const [plan, setPlan] = useState<Plan>('yearly');
  const [busy, setBusy] = useState(false);

  const done = () => (next ? router.replace(next as Href) : router.back());
  const buy = async () => {
    setBusy(true);
    try {
      await purchase(plan);
      done();
    } catch (e) {
      const reason = (e as Error).message;
      if (reason === 'cancelled') return;
      if (reason === 'failed') Alert.alert(t('premium.failedTitle'), t('premium.failedBody'));
      else Alert.alert(t('premium.unavailableTitle'), t('premium.unavailableBody'));
    } finally {
      setBusy(false);
    }
  };
  const onRestore = async () => {
    setBusy(true);
    const ok = await restore();
    setBusy(false);
    if (ok) done();
    else Alert.alert(t('premium.restore'), t('premium.restoreNone'));
  };

  const features: [IconName, string, string][] = [
    ['group', 'premium.f1Title', 'premium.f1Body'],
    ['target', 'premium.f2Title', 'premium.f2Body'],
  ];

  return (
    <Screen
      header={<NavBar backIcon="close" bare />}
      contentGap={16}
      footer={
        <>
          <Button label={busy ? t('premium.purchasing') : t('premium.cta')} disabled={busy} onPress={() => void buy()} />
          <Text variant="body/s" color="text/tertiary" style={styles.center}>
            {t('premium.legal')}
          </Text>
          <Button kind="text" label={t('premium.restore')} disabled={busy} style={styles.self} onPress={() => void onRestore()} />
        </>
      }>
      {reason === 'league' || reason === 'custom' ? (
        <View style={styles.start}>
          <Tag icon={reason === 'league' ? 'group' : 'target'} label={t(`premium.reason_${reason}`)} />
        </View>
      ) : null}
      <View style={styles.titleRow}>
        <View style={[styles.crown, { backgroundColor: colors['rank/gold'] }]}>
          <Icon name="crown" size={28} color="text/on-accent" />
        </View>
        <Text variant="display" accessibilityRole="header" style={styles.flex}>
          {t('premium.title')}
        </Text>
      </View>
      <View style={styles.gap8}>
        {features.map(([icon, title, body]) => (
          <Card key={title} kind="row" style={styles.feature}>
            <IconTile icon={icon} tone="brand" />
            <View style={styles.flex}>
              <Text variant="body/l">{t(title)}</Text>
              <Text variant="body/s" color="text/tertiary">
                {t(body)}
              </Text>
            </View>
          </Card>
        ))}
      </View>
      <Text variant="body/s" color="text/tertiary">
        {t('premium.freeNote')}
      </Text>
      <View accessibilityRole="radiogroup" style={styles.gap8}>
        {(['yearly', 'monthly'] as const).map((p) => {
          const sel = p === plan;
          return (
            <Pressable
              key={p}
              accessibilityRole="radio"
              accessibilityState={{ checked: sel }}
              accessibilityLabel={`${t(`premium.${p}`)}, ${t('premium.trial')}, ${t('premium.priceTbd')}`}
              onPress={() => setPlan(p)}
              style={[
                styles.plan,
                {
                  backgroundColor: sel ? colors['brand/primary-subtle'] : colors['surface/raised'],
                  borderColor: sel ? colors['brand/primary'] : colors['border/subtle'],
                  borderWidth: sel ? 2 : 1,
                },
              ]}>
              <Icon name={sel ? 'check-circle' : 'circle'} size={24} color={sel ? 'brand/primary' : 'text/disabled'} />
              <View style={styles.flex}>
                <View style={styles.row}>
                  <Text variant="label/m">{t(`premium.${p}`)}</Text>
                  <View style={[styles.trial, { backgroundColor: colors['brand/secondary'] }]}>
                    <Text variant="label/xs" color="text/on-accent">
                      {t('premium.trial')}
                    </Text>
                  </View>
                </View>
                <Text variant="body/s" color="text/tertiary">
                  {t('premium.priceTbd')}
                </Text>
              </View>
              <View style={styles.price}>
                <Text variant="numeric">{PRICE}</Text>
                <Text variant="body/s" color="text/tertiary">
                  {t(p === 'yearly' ? 'premium.perYear' : 'premium.perMonth')}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap8: { gap: 8 },
  start: { flexDirection: 'row' },
  center: { textAlign: 'center' },
  self: { alignSelf: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  crown: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  trial: { paddingHorizontal: 6, paddingVertical: 2 },
  price: { alignItems: 'flex-end' },
});
