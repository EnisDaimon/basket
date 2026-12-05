import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { formatDuration, STEP_BACK_BASKETS, useStepBackRecords } from '@/features/drills/step-back';
import { usePortrait } from '@/features/play/use-orientation';

/** Bir adım geri sonucu: süre, şut, isabet ve kişisel rekor. */
export default function StepBackResult() {
  const { t } = useTranslation();
  usePortrait();
  const last = useStepBackRecords((s) => s.last);
  if (!last) return <Redirect href="/drill/step-back" />;
  const accuracy = Math.round((STEP_BACK_BASKETS / Math.max(last.shots, 1)) * 100);

  return (
    <Screen
      contentGap={24}
      header={<NavBar backIcon="close" title={t('stepBack.resultTitle')} onBack={() => router.dismissTo('/drill/step-back')} />}
      footer={
        <>
          <Button label={t('stepBack.again')} leadingIcon="refresh" onPress={() => router.replace('/drill/step-back/game')} />
          <Button kind="text" label={t('stepBack.done')} style={styles.center} onPress={() => router.dismissAll()} />
        </>
      }>
      <Card style={styles.hero}>
        {last.record ? <Tag kind="brand" icon="trophy" label={t('stepBack.newRecord')} /> : null}
        <Text variant="label/xs" color="text/tertiary">
          {t('stepBack.time')}
        </Text>
        <Text variant="hud/score" color={last.record ? 'state/success' : 'text/primary'}>
          {formatDuration(last.timeMs)}
        </Text>
      </Card>
      <View style={styles.stats}>
        <StatBox label={t('stepBack.shots')} value={String(last.shots)} />
        <StatBox label={t('stepBack.baskets')} value={String(STEP_BACK_BASKETS)} />
        <StatBox label={t('stepBack.accuracy')} value={`%${accuracy}`} />
      </View>
      {last.previous ? (
        <Text variant="body/m" color="text/secondary">
          {t('stepBack.previous', { time: formatDuration(last.previous.timeMs), shots: last.previous.shots })}
        </Text>
      ) : null}
      <Text variant="body/s" color="text/tertiary">
        {t('stepBack.mockNote')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
  hero: { padding: 16, gap: 4, alignItems: 'flex-start' },
  stats: { flexDirection: 'row', gap: 8 },
});
