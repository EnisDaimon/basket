import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HeroIcon } from '@/components/ui/hero-icon';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import { Text } from '@/components/ui/text';
import { formatDuration, useStepBackBest } from '@/features/drills/step-back';
import { usePortrait } from '@/features/play/use-orientation';

/** İdman › Bir adım geri: kurallar ve kişisel rekor. */
export default function StepBackIntro() {
  const { t } = useTranslation();
  usePortrait();
  const best = useStepBackBest();
  const rules = [t('stepBack.rule1'), t('stepBack.rule2'), t('stepBack.rule3'), t('stepBack.rule4')];

  return (
    <Screen
      contentGap={24}
      header={<NavBar title={t('stepBack.title')} />}
      footer={<Button label={t('stepBack.start')} leadingIcon="play-fill" onPress={() => router.push('/drill/step-back/game')} />}>
      <View style={styles.intro}>
        <HeroIcon icon="step-back" />
        <Text variant="title/l" accessibilityRole="header">
          {t('stepBack.title')}
        </Text>
        <Text variant="body/m" color="text/secondary">
          {t('stepBack.introBody')}
        </Text>
      </View>
      <View style={styles.section}>
        <SectionHeader title={t('stepBack.bestTitle')} />
        {best ? (
          <View style={styles.stats}>
            <StatBox label={t('stepBack.time')} value={formatDuration(best.timeMs)} />
            <StatBox label={t('stepBack.shots')} value={String(best.shots)} />
          </View>
        ) : (
          <Card style={styles.empty}>
            <Text variant="body/m" color="text/secondary">
              {t('stepBack.noBest')}
            </Text>
          </Card>
        )}
      </View>
      <View style={styles.section}>
        <SectionHeader title={t('stepBack.rulesTitle')} />
        {rules.map((r, i) => (
          <View key={r} style={styles.rule}>
            <Text variant="numeric" color="brand/primary" style={styles.ruleNo}>
              {i + 1}
            </Text>
            <Text variant="body/m" style={styles.flex}>
              {r}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { gap: 16 },
  section: { gap: 8 },
  stats: { flexDirection: 'row', gap: 8 },
  empty: { padding: 16 },
  rule: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 4 },
  ruleNo: { width: 20 },
});
