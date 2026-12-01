import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { PageIndicator } from '@/components/ui/page-indicator';
import { Text } from '@/components/ui/text';
import { useSession } from '@/features/auth/session-store';
import { OnboardingScene, type SceneName } from '@/features/onboarding/illustrations';
import { useTheme } from '@/theme/theme-provider';

const SCENES: SceneName[] = ['place', 'shoot', 'climb'];

/** Yazının, sayfa kaydırmasının ne kadarında tamamen kaybolduğu (0–1). Giden yazı tam ortada kaybolur, gelen yazı ortadan sonra belirir; ikisi hiç üst üste binmez. */
const FADE = 0.5;

/**
 * A2 · Tanıtım (3 sayfa, atlanabilir).
 * Yalnızca fotoğraflar yana kayar; yazılar yerinde kalır. Kaydırmayla giden yazı solup küçülerek arkaya çekilir,
 * sıradaki yazı belirip büyüyerek öne çıkar.
 */
export default function Onboarding() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const markSeen = useSession((s) => s.markOnboardingSeen);
  const scroller = useRef<ScrollViewInstance>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const [index, setIndex] = useState(0);
  const pages = t('onboarding.pages', { returnObjects: true }) as { title: string; body: string }[];
  const last = index === pages.length - 1;

  const finish = () => {
    markSeen();
    router.replace('/sign-in');
  };

  // Sayfa yarıyı geçince gösterge ve buton metni güncellenir ("Devam" düğmesiyle kaydırmada da çalışır).
  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
    useNativeDriver: true,
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.min(pages.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / width)));
      if (i !== index) setIndex(i);
    },
  });

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'], paddingTop: insets.top }]}>
      <View style={styles.top}>
        {!last ? <Button kind="text" label={t('onboarding.skip')} onPress={finish} style={styles.skip} /> : null}
      </View>
      <Animated.ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.photos}>
        {pages.map((p, i) => (
          <View key={p.title} style={[styles.photo, { width }]}>
            <OnboardingScene name={SCENES[i]} width={width - 48} />
          </View>
        ))}
      </Animated.ScrollView>
      <View style={styles.below}>
        <PageIndicator count={pages.length} index={index} />
        <View style={styles.textStack} accessible accessibilityLabel={`${pages[index].title}. ${pages[index].body}`}>
          {pages.map((p, i) => {
            const inputRange = [(i - FADE) * width, i * width, (i + FADE) * width];
            const opacity = scrollX.interpolate({ inputRange, outputRange: [0, 1, 0], extrapolate: 'clamp' });
            const scale = scrollX.interpolate({ inputRange, outputRange: [0.88, 1, 0.88], extrapolate: 'clamp' });
            return (
              <Animated.View
                key={p.title}
                pointerEvents="none"
                importantForAccessibility="no-hide-descendants"
                accessibilityElementsHidden
                style={[styles.text, { opacity, transform: [{ scale }] }]}>
                <Text variant="display" accessibilityRole="header">
                  {p.title}
                </Text>
                <Text variant="body/m" color="text/secondary">
                  {p.body}
                </Text>
              </Animated.View>
            );
          })}
        </View>
      </View>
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
  photos: { flexGrow: 0 },
  photo: { paddingHorizontal: 24, paddingTop: 32 },
  below: { flex: 1, paddingHorizontal: 24, paddingTop: 28, gap: 28 },
  textStack: { flex: 1 },
  // Yazılar üst üste durur; sol üstten büyüyüp küçülür ki başlık hizası kaymasın.
  text: { position: 'absolute', top: 0, left: 0, right: 0, gap: 12, transformOrigin: 'left top' },
  footer: { paddingHorizontal: 16, paddingTop: 8 },
});
