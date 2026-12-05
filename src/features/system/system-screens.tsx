import { useTranslation } from 'react-i18next';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';

// TODO(karar): mağaza kimlikleri yayından sonra.
const STORE_URL = Platform.select({ ios: 'https://apps.apple.com/app/id6842936152', default: 'https://play.google.com/store/apps/details?id=jamlabs.swish.app' });

/** F6 · Zorunlu güncelleme. Uygulamanın tamamını kapatır; kapatma/geri yok. */
export function ForceUpdate() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'], paddingTop: insets.top + 56, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.body}>
        <HeroIcon icon="refresh" />
        <Text variant="title/l" accessibilityRole="header">
          {t('system.updateTitle')}
        </Text>
        <Text variant="body/m" color="text/secondary">
          {t('system.updateBody')}
        </Text>
      </View>
      <View style={styles.footer}>
        <Button label={t('system.updateCta')} onPress={() => void Linking.openURL(STORE_URL)} />
      </View>
    </View>
  );
}

/** F5 · Genel hata (rota hata sınırı ve yükleme hataları). */
export function ErrorView({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, styles.center, { backgroundColor: colors['surface/base'], paddingTop: insets.top }]}>
      <EmptyState icon="info" title={t('system.errorTitle')} body={t('system.errorBody')} />
      <Button label={t('system.retry')} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { justifyContent: 'center', padding: 16, gap: 16 },
  body: { flex: 1, paddingHorizontal: 24, gap: 16 },
  footer: { paddingHorizontal: 16 },
});
