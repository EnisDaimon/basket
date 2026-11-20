import { Link } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { TopBar } from '@/components/navigation/top-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useSession } from '@/features/auth/session-store';
import { useTheme } from '@/theme/theme-provider';

/** Henüz kodlanmamış sekmeler için geçici ekran. Bölümler kodlandıkça kalkacak. */
export function ScreenPlaceholder({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const signOut = useSession((s) => s.signOut);
  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <TopBar title={t(titleKey)} />
      <View style={styles.body}>
        <Text variant="body/m" color="text/secondary">
          {t('common.comingSoon')}
        </Text>
        {__DEV__ ? (
          <>
            <Link href="/dev/components" asChild>
              <Button kind="outline" label={t('common.componentGallery')} trailingIcon="arrow-right" />
            </Link>
            <Button kind="text" label={t('common.devSignOut')} onPress={signOut} />
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: 16, gap: 16 },
});
