import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon/icon';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';

type Props = {
  title?: string;
  /** Geri (varsayılan) ya da kapat. */
  backIcon?: 'arrow-left' | 'close';
  onBack?: () => void;
  action?: { icon: IconName; label: string; onPress: () => void };
  /** Kenarlıksız ve zeminsiz (karşılama ekranları gibi). */
  bare?: boolean;
};

/** Figma: Components / Nav Bar. Alt sayfaların üst barı. */
export function NavBar({ title, backIcon = 'arrow-left', onBack, action, bare = false }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        { paddingTop: insets.top },
        bare
          ? null
          : { backgroundColor: colors['surface/raised'], borderBottomWidth: 1, borderBottomColor: colors['border/subtle'] },
      ]}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(backIcon === 'close' ? 'common.close' : 'common.back')}
          onPress={onBack ?? (() => (router.canGoBack() ? router.back() : undefined))}
          style={styles.btn}>
          <Icon name={backIcon} size={24} />
        </Pressable>
        <Text variant="title/m" style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title ?? ''}
        </Text>
        {action ? (
          <Pressable accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} style={styles.btn}>
            <Icon name={action.icon} size={24} />
          </Pressable>
        ) : (
          <View style={styles.btn} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
});
