import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourtMap } from '@/components/court/court-map';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { findAnyPlayable as findPlayable } from '@/features/custom/custom-store';
import { MOCK_PLAYER } from '@/data/mock-player';
import { useAttempt } from '@/features/game/attempt-store';
import { useMe } from '@/features/profile/use-me';
import { useMyCityRank } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { usePortrait } from '@/features/play/use-orientation';
import { useTheme } from '@/theme/theme-provider';

/**
 * B13 · Skor kartı paylaşma önizlemesi (1080×1350, 4:5).
 * TODO: kartı görsel olarak yakalayıp paylaşmak (react-native-view-shot) ve galeriye kaydetmek.
 * Şimdilik sistem paylaşım menüsüne metin gönderilir.
 */
export default function ShareCard() {
  const { t } = useTranslation();
  const me = useMe();
  const cityRank = useMyCityRank(isSupabaseConfigured);
  const place = isSupabaseConfigured ? `${me.city}${cityRank != null ? ` #${cityRank}` : ''}` : `${MOCK_PLAYER.city} #${MOCK_PLAYER.cityRank}`;
  usePortrait();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const a = useAttempt((s) => s.last);
  const p = findPlayable(a?.playableId ?? 'kose-uzmani');
  if (!p) return <Redirect href="/" />;
  const score = a ? a.score : 24;
  const max = a ? a.max : 30;
  const pct = a && a.shots ? Math.round((a.made / a.shots) * 100) : 80;
  const cardW = Math.min(width - 64, 360);
  const done = Object.fromEntries((a?.zones ?? [{ zone: 'SOL_KOSE_3' }, { zone: 'SAG_KOSE_3' }]).map((z) => [z.zone, 'done' as const]));

  const share = () => void Share.share({ message: t('result.shareMessage', { name: p.name, score: max ? `${score}/${max}` : String(score) }) });

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('result.shareTitle')} backIcon="close" />
      <View style={styles.body}>
        {/* Temadan bağımsız koyu kart (dışa aktarılan görsel). */}
        <View style={[styles.card, { width: cardW, aspectRatio: 4 / 5 }]} accessibilityLabel={max ? `${p.name} ${score}/${max}` : `${p.name} ${score}`}>
          <View style={styles.logo}>
            <View style={styles.accent} />
            <Text variant="title/l" style={styles.white}>
              Basket
            </Text>
          </View>
          <Tag kind="brand" icon="flame" label={p.name} />
          <View style={styles.baseline}>
            <Text variant="hud/score" style={[styles.white, styles.score]}>
              {String(score)}
            </Text>
            {max ? <Text variant="title/l" style={{ color: '#94A3B8' }}>{`/${max}`}</Text> : null}
          </View>
          <Text variant="body/m" style={{ color: '#C6FF3D' }}>
            {t('result.accuracyRecord', { pct })}
          </Text>
          <View style={styles.center}>
            <CourtMap states={done} fallback="off" hud width={(cardW - 48) * 0.72} />
          </View>
          <View style={styles.footer}>
            <Text variant="label/m" style={styles.white}>{place}</Text>
            <Text variant="body/s" style={{ color: '#94A3B8' }}>
              {t('result.downloadCta')}
            </Text>
          </View>
        </View>
        <Text variant="body/s" color="text/tertiary">
          {t('result.shareNote')}
        </Text>
      </View>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'], paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button label={t('common.share')} leadingIcon="share" onPress={share} />
        <Button kind="outline" label={t('result.saveImage')} disabled onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  white: { color: '#FFFFFF' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16 },
  card: { backgroundColor: '#111118', padding: 24, gap: 10, justifyContent: 'space-between' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accent: { width: 8, height: 24, backgroundColor: '#FF5A1F' },
  baseline: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  score: { fontSize: 88, lineHeight: 88 },
  center: { alignItems: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: { paddingHorizontal: 16, paddingTop: 12, gap: 12, borderTopWidth: 1 },
});
