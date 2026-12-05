import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { FilterChip } from '@/components/ui/filter-chip';
import { Text } from '@/components/ui/text';
import { isMockFormEngine, type FormCheck } from '@/features/form/form-engine';
import { useFormAnalysis } from '@/features/form/form-store';
import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';

/** Form analizi sonucu: şut başına form puanı ve dört kısmın değerlendirmesi. */
export default function FormResult() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const status = useFormAnalysis((s) => s.status);
  const shots = useFormAnalysis((s) => s.shots);
  const [index, setIndex] = useState(0);
  const shot = shots[Math.min(index, shots.length - 1)];

  const footer = (
    <>
      <Button label={t('form.again')} leadingIcon="camera" onPress={() => router.replace('/form')} />
      <Button kind="text" label={t('form.done')} style={styles.center} onPress={() => router.dismissAll()} />
    </>
  );

  if (status === 'analyzing') {
    return (
      <View style={[styles.loading, { backgroundColor: colors['surface/base'] }]}>
        <ActivityIndicator size="large" color={colors['brand/primary']} />
        <Text variant="body/m" color="text/secondary">
          {t('form.analyzing')}
        </Text>
      </View>
    );
  }

  return (
    <Screen gutter={16} contentGap={24} header={<NavBar backIcon="close" title={t('form.resultTitle')} onBack={() => router.dismissAll()} />} footer={footer}>
      {status === 'error' ? <EmptyState icon="warning" title={t('form.errorTitle')} body={t('form.errorBody')} /> : null}
      {status !== 'error' && !shot ? <EmptyState icon="video" title={t('form.noShotTitle')} body={t('form.noShotBody')} /> : null}
      {shot ? (
        <>
          {shots.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {shots.map((s, i) => (
                <FilterChip key={i} label={`${t('form.shotN', { n: i + 1 })} · ${s.score}`} selected={i === index} onPress={() => setIndex(i)} />
              ))}
            </ScrollView>
          ) : null}
          <Card style={styles.scoreCard}>
            <Text variant="label/xs" color="text/tertiary">
              {t('form.score')}
            </Text>
            <Text variant="hud/score" color={shot.score >= 80 ? 'state/success' : 'text/primary'}>
              {shot.score}
            </Text>
            <View style={[styles.bar, { backgroundColor: colors['surface/sunken'] }]}>
              <View style={[styles.barFill, { width: `${shot.score}%`, backgroundColor: colors['brand/primary'] }]} />
            </View>
          </Card>
          <View style={styles.list}>
            {shot.checks.map((c) => (
              <CheckRow key={c.id} check={c} />
            ))}
          </View>
          {isMockFormEngine ? (
            <Text variant="body/s" color="text/tertiary">
              {t('form.mockNote')}
            </Text>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const GRADE: Record<FormCheck['grade'], { icon: IconName; color: ColorToken }> = {
  good: { icon: 'check-circle', color: 'state/success' },
  fix: { icon: 'warning', color: 'game/invalid' },
  unknown: { icon: 'help', color: 'text/tertiary' },
};

function CheckRow({ check }: { check: FormCheck }) {
  const { t } = useTranslation();
  const g = GRADE[check.grade];
  const body =
    check.grade === 'good'
      ? t(`form.good.${check.id}`)
      : check.grade === 'fix' && check.hint
        ? t(`form.hint.${check.hint}`)
        : t('form.unknownBody');
  return (
    <Card style={styles.row}>
      <Icon name={g.icon} size={24} color={g.color} />
      <View style={styles.flex}>
        <View style={styles.rowHead}>
          <Text variant="body/l">{t(`form.checks.${check.id}`)}</Text>
          <Text variant="label/s" color={g.color}>
            {t(`form.grade.${check.grade}`)}
          </Text>
        </View>
        <Text variant="body/m" color="text/secondary">
          {body}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignSelf: 'center' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  chips: { gap: 8 },
  scoreCard: { padding: 16, gap: 4 },
  bar: { height: 8, marginTop: 8 },
  barFill: { height: 8 },
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14 },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 2 },
});
