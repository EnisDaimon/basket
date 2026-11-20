import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { PageIndicator } from '@/components/ui/page-indicator';
import { Text } from '@/components/ui/text';
import { useSession } from '@/features/auth/session-store';
import { OnboardingScene, type SceneName } from '@/features/onboarding/illustrations';
import { useTheme } from '@/theme/theme-provider';

const SCENES: SceneName[] = ['place', 'shoot', 'climb'];

/** A2 · Tanıtım (3 sayfa, atlanabilir). */
export default function Onboarding() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const markSeen = useSession((s) => s.markOnboardingSeen);
  const scroller = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const pages = t('onboarding.pages', { returnObjects: true }) as { title: string; body: string }[];
  const last = index === pages.length - 1;

  const finish = () => {
    markSeen();
    router.replace('/sign-in');
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'], paddingTop: insets.top }]}>
      <View style={styles.top}>
        {!last ? <Button kind="text" label={t('onboarding.skip')} onPress={finish} style={styles.skip} /> : null}
      </View>
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        style={styles.flex}>
        {pages.map((p, i) => (
          <View key={p.title} style={[styles.page, { width }]} accessibilityLabel={`${p.title}. ${p.body}`}>
            <OnboardingScene name={SCENES[i]} width={width - 48} />
            <PageIndicator count={pages.length} index={i} />
            <View style={styles.text}>
              <Text variant="display" accessibilityRole="header">
                {p.title}
              </Text>
              <Text variant="body/m" color="text/secondary">
                {p.body}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          label={last ? t('onboarding.start') : t('onboarding.next')}
          onPress={() => (last ? finish() : scroller.current?.scrollTo({ x: (index + 1) * width, animated: true }))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { height: 44, alignItems: 'flex-end', paddingHorizontal: 16 },
  skip: { alignSelf: 'flex-end' },
  page: { paddingHorizontal: 24, paddingTop: 32, gap: 28 },
  text: { gap: 12 },
  footer: { paddingHorizontal: 16, paddingTop: 8 },
});
