import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { Redirect } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Share, StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';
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

/** Dışa aktarılan görselin boyutu (Instagram dikey gönderi, 4:5). */
const EXPORT = { width: 1080, height: 1350 };

/**
 * B13 · Skor kartı paylaşma: önizlemedeki kart 1080×1350 PNG olarak yakalanır (react-native-view-shot);
 * sistem paylaşım menüsüne görsel olarak gider ya da Fotoğraflar'a kaydedilir (yalnızca yazma izni).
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
  const card = useRef<ViewInstance>(null);
  const [busy, setBusy] = useState<'share' | 'save'>();
  const [status, setStatus] = useState<'saved' | 'saveDenied' | 'saveFailed'>();
  const p = findPlayable(a?.playableId ?? 'kose-uzmani');
  if (!p) return <Redirect href="/" />;
  const score = a ? a.score : 24;
  const max = a ? a.max : 30;
  const pct = a && a.shots ? Math.round((a.made / a.shots) * 100) : 80;
  const cardW = Math.min(width - 64, 360);
  const done = Object.fromEntries((a?.zones ?? [{ zone: 'SOL_KOSE_3' }, { zone: 'SAG_KOSE_3' }]).map((z) => [z.zone, 'done' as const]));

  const message = t('result.shareMessage', { name: p.name, score: max ? `${score}/${max}` : String(score) });
  /** Kartı PNG dosyasına çevirir (geçici dosya; paylaşım ve kayıt sonrası sistem temizler). */
  const capture = () => captureRef(card, { format: 'png', quality: 1, result: 'tmpfile', ...EXPORT });

  const share = async () => {
    setBusy('share');
    setStatus(undefined);
    try {
      const uri = await capture();
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: message });
      } else {
        await Share.share({ message, url: uri });
      }
    } catch {
      // Görsel yakalanamazsa en azından metin paylaşılır.
      await Share.share({ message });
    } finally {
      setBusy(undefined);
    }
  };

  const save = async () => {
    setBusy('save');
    setStatus(undefined);
    try {
      const perm = await requestPermissionsAsync(true, ['photo']);
      if (!perm.granted) return setStatus('saveDenied');
      await Asset.create(await capture());
      setStatus('saved');
    } catch {
      setStatus('saveFailed');
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('result.shareTitle')} backIcon="close" />
      <View style={styles.body}>
        {/* Temadan bağımsız koyu kart (dışa aktarılan görsel). */}
        <View ref={card} collapsable={false} style={[styles.card, { width: cardW, aspectRatio: 4 / 5 }]} accessibilityLabel={max ? `${p.name} ${score}/${max}` : `${p.name} ${score}`}>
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
        {status ? (
          <Text variant="body/s" color={status === 'saved' ? 'state/success' : 'game/invalid'} accessibilityLiveRegion="polite" style={styles.status}>
            {t(`result.${status}`)}
          </Text>
        ) : (
          <Text variant="body/s" color="text/tertiary">
            {t('result.shareNote')}
          </Text>
        )}
        {status === 'saveDenied' ? <Button kind="text" label={t('result.openSettings')} onPress={() => void Linking.openSettings()} /> : null}
      </View>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'], paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button label={t('common.share')} leadingIcon="share" disabled={!!busy} onPress={() => void share()} />
        <Button kind="outline" label={t('result.saveImage')} leadingIcon="download" disabled={!!busy} onPress={() => void save()} />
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
  status: { textAlign: 'center' },
});
