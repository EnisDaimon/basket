import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';

import { OfflineBanner } from './offline-banner';
import { useTheme } from '@/theme/theme-provider';

type Props = { title: string; right?: ReactNode };

/** Figma: Components / Top Bar. Ana sekmelerin üst barı; en sağda Profil'i açan profil resmi. */
export function TopBar({ title, right }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: insets.top, backgroundColor: colors['surface/raised'], borderBottomColor: colors['border/subtle'] },
      ]}>
      <View style={styles.bar}>
        <View style={styles.titleGroup}>
          <View style={[styles.accent, { backgroundColor: colors['brand/primary'] }]} />
          <Text variant="title/l" accessibilityRole="header">
            {title}
          </Text>
        </View>
        <View style={styles.actions}>
          {right}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('tabs.profile')}
            onPress={() => router.navigate('/profil')}
            hitSlop={4}
            style={styles.avatar}>
            <Avatar size={36} me />
          </Pressable>
        </View>
      </View>
      <OfflineBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderBottomWidth: 1 },
  bar: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accent: { width: 8, height: 24 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
