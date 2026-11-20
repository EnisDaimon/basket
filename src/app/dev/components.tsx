import { Redirect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon/icon';
import { iconPaths, type IconName } from '@/components/icon/paths';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { useTheme, type SchemePreference } from '@/theme/theme-provider';
import { textVariants, type TextVariant } from '@/theme/typography';

/** Yalnızca geliştirme: tasarım sistemini cihazda Figma ile karşılaştırmak için. */
export default function ComponentGallery() {
  const { t } = useTranslation();
  const { colors, preference, setPreference } = useTheme();
  const insets = useSafeAreaInsets();
  if (!__DEV__) return <Redirect href="/" />;

  const prefs: SchemePreference[] = ['system', 'light', 'dark'];

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('gallery.title')} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <SectionHeader title={t('gallery.theme')} />
        <View style={[styles.segment, { backgroundColor: colors['surface/sunken'], borderColor: colors['border/subtle'] }]}>
          {prefs.map((p) => {
            const sel = p === preference;
            return (
              <Pressable
                key={p}
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                onPress={() => setPreference(p)}
                style={[
                  styles.segItem,
                  sel && { backgroundColor: colors['surface/raised'], borderColor: colors['border/subtle'], borderWidth: 1 },
                ]}>
                <Text variant="label/s" color={sel ? 'text/primary' : 'text/tertiary'}>
                  {t(`gallery.${p}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <SectionHeader title={t('gallery.typography')} />
        {(Object.keys(textVariants) as TextVariant[]).map((v) => (
          <View key={v} style={styles.typeRow}>
            <Text variant="body/s" color="text/tertiary">
              {v}
            </Text>
            <Text variant={v} numberOfLines={1}>
              {v.startsWith('body') ? t('gallery.sampleBody') : v === 'numeric' || v === 'hud/score' ? '24/30' : t('gallery.sample')}
            </Text>
          </View>
        ))}

        <SectionHeader title={t('gallery.buttons')} />
        <Button label={t('gallery.play')} leadingIcon="video" trailingIcon="duel-fill" />
        <Button label={t('gallery.play')} disabled />
        <View style={styles.row}>
          <Button kind="outline" label={t('gallery.duel')} leadingIcon="sword" fill />
          <Button kind="secondary" label={t('gallery.accept')} fill />
        </View>
        <Button kind="text" label={t('gallery.enter')} trailingIcon="arrow-right" />

        <SectionHeader title={t('gallery.tags')} />
        <View style={styles.row}>
          <Tag kind="brand" label={t('gallery.season')} icon="flame" />
          <Tag label={t('gallery.medium')} />
          <Tag label="Ankara · #34" icon="map-pin" iconColor="state/success" />
        </View>

        <SectionHeader title={t('gallery.iconTiles')} />
        <View style={styles.row}>
          <IconTile icon="target" />
          <IconTile icon="flame" tone="brand" />
          <IconTile icon="target" tone="lime" />
        </View>

        <SectionHeader title={t('gallery.statBoxes')} />
        <View style={styles.row}>
          <StatBox label={t('gallery.bestScore')} value="21/30" />
          <StatBox label={t('gallery.timeLeft')} value={t('gallery.days')} />
        </View>

        <SectionHeader title={t('gallery.recent')} actionLabel={t('gallery.all')} onAction={() => {}} />

        <SectionHeader title={t('gallery.icons')} />
        <View style={styles.iconGrid}>
          {(Object.keys(iconPaths) as IconName[]).map((n) => (
            <View key={n} style={styles.iconCell}>
              <Icon name={n} size={24} />
              <Text variant="body/s" color="text/tertiary" numberOfLines={1} style={styles.iconLabel}>
                {n}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  segment: { flexDirection: 'row', gap: 4, padding: 4, borderWidth: 1 },
  segItem: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' },
  typeRow: { gap: 2 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconCell: { width: 76, alignItems: 'center', gap: 4, paddingVertical: 8 },
  iconLabel: { fontSize: 10, lineHeight: 12 },
});
