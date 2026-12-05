import { Image } from 'expo-image';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { Redirect } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Share, StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { CourtMap } from '@/components/court/court-map';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { findAnyPlayable as findPlayable } from '@/features/custom/custom-store';
import { MOCK_PLAYER } from '@/data/mock-player';
import { useAttempt } from '@/features/game/attempt-store';
import { useMe } from '@/features/profile/use-me';
import { useMyCityRank } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { usePortrait } from '@/features/play/use-orientation';
import { useTheme } from '@/theme/theme-provider';

/** Dışa aktarılan görselin boyutu (Instagram hikâyesi, 9:16). */
const EXPORT = { width: 1080, height: 1920 };
const W = '#FFFFFF';

/**
 * B13 · Skor kartı (hikâye): oyuncunun galeriden seçtiği fotoğrafın üstüne skor, isabet, oyun adı, şehir sırası,
 * saha haritası, logo ve @kullanıcı adı yazılır. Fotoğraf yoksa koyu Swish zemini. Kart 1080×1920 PNG olarak yakalanır
 * (react-native-view-shot); sistem paylaşım menüsüne gider ya da Fotoğraflar'a kaydedilir (yalnızca yazma izni).
 */
export default function ShareCard() {
  const { t } = useTranslation();
  const me = useMe();
  const cityRank = useMyCityRank(isSupabaseConfigured);
  // Şehir sırası yoksa (henüz sıralamaya girmemiş) yalnızca şehir yazılır.
  const rank = isSupabaseConfigured ? cityRank : MOCK_PLAYER.cityRank;
  const city = isSupabaseConfigured ? me.city : MOCK_PLAYER.city;
  const place = rank != null ? `${city} #${rank}` : city;
  usePortrait();
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const a = useAttempt((s) => s.last);
  const card = useRef<ViewInstance>(null);
  const [photo, setPhoto] = useState<string>();
  const [busy, setBusy] = useState<'share' | 'save'>();
  const [status, setStatus] = useState<'saved' | 'saveDenied' | 'saveFailed'>();
  const p = findPlayable(a?.playableId ?? 'kose-uzmani');
  if (!p) return <Redirect href="/" />;
  const score = a ? a.score : 24;
  const max = a ? a.max : 30;
  const pct = a && a.shots ? Math.round((a.made / a.shots) * 100) : 80;
  // Önizleme: ekran yüksekliğine sığan 9:16 kart (üst çubuk + alt düğmeler + not için yer bırakılır).
  const cardW = Math.min(width - 48, ((height - insets.top - insets.bottom - 300) * 9) / 16);
  const done = Object.fromEntries((a?.zones ?? [{ zone: 'SOL_KOSE_3' }, { zone: 'SAG_KOSE_3' }]).map((z) => [z.zone, 'done' as const]));
  const scoreText = max ? `${score}/${max}` : String(score);

  const message = t('result.shareMessage', { name: p.name, score: scoreText });
  /** Kartı PNG dosyasına çevirir (geçici dosya; paylaşım ve kayıt sonrası sistem temizler). */
  const capture = () => captureRef(card, { format: 'png', quality: 1, result: 'tmpfile', ...EXPORT });

  /** Galeriden fotoğraf (sistem seçicisi; okuma izni istemez). Kırpma 9:16. */
  const pick = async () => {
    const r = await launchImageLibraryAsync({ mediaTypes: 'images', allowsEditing: true, aspect: [9, 16], quality: 0.9 });
    if (!r.canceled && r.assets[0]) {
      setPhoto(r.assets[0].uri);
      setStatus(undefined);
    }
  };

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

  const k = cardW / 360; // Yazılar kart genişliğiyle ölçeklenir: dışa aktarılan görsel her telefonda aynı görünür.

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('result.shareTitle')} backIcon="close" />
      <View style={styles.body}>
        <View
          ref={card}
          collapsable={false}
          style={[styles.card, { width: cardW, height: (cardW * 16) / 9 }]}
          accessibilityLabel={`${p.name} ${scoreText}, %${pct}, ${place}`}>
          {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
          <View style={[styles.overlay, { paddingTop: 64 * k, gap: 18 * k }]}>
            <Text variant="label/m" style={[styles.white, styles.shadow, { fontSize: 15 * k, lineHeight: 19 * k }]}>
              {p.name}
            </Text>
            <View style={[styles.stats, { gap: 30 * k }]}>
              <Stat k={k} label={t('result.storyScore')} value={scoreText} />
              <Stat k={k} label={t('result.storyAccuracy')} value={`%${pct}`} />
              <Stat k={k} label={rank != null ? t('result.storyRank') : t('result.storyCity')} value={place} />
            </View>
            <CourtMap states={done} fallback="off" story width={190 * k} />
            <View style={[styles.brand, { width: 270 * k }]}>
              <View style={styles.logoShadow}>
                <Logo height={26 * k} color={W} />
              </View>
              <Text variant="body/m" style={[styles.white, styles.shadow, { fontSize: 15 * k, lineHeight: 19 * k }]}>
                {`@${me.handle}`}
              </Text>
            </View>
          </View>
        </View>
        {status ? (
          <Text variant="body/s" color={status === 'saved' ? 'state/success' : 'game/invalid'} accessibilityLiveRegion="polite" style={styles.center}>
            {t(`result.${status}`)}
          </Text>
        ) : (
          <Text variant="body/s" color="text/tertiary" style={styles.center}>
            {t('result.shareNote')}
          </Text>
        )}
        {status === 'saveDenied' ? <Button kind="text" label={t('result.openSettings')} onPress={() => void Linking.openSettings()} /> : null}
      </View>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'], paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.row}>
          <Button kind="outline" label={photo ? t('result.changePhoto') : t('result.pickPhoto')} leadingIcon="image" fill onPress={() => void pick()} />
          <Button kind="outline" label={t('result.saveImage')} leadingIcon="download" fill disabled={!!busy} onPress={() => void save()} />
        </View>
        <Button label={t('common.share')} leadingIcon="share" disabled={!!busy} onPress={() => void share()} />
      </View>
    </View>
  );
}

function Stat({ k, label, value }: { k: number; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="body/s" style={[styles.white, styles.shadow, { fontSize: 13 * k, lineHeight: 17 * k }]}>
        {label}
      </Text>
      <Text variant="title/m" style={[styles.white, styles.shadow, { fontSize: 24 * k, lineHeight: 29 * k }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  white: { color: W },
  // Açık renkli fotoğraflarda da okunsun diye yumuşak gölge (Hevy tarzı: zemin yok, yalnızca yazı).
  shadow: { textShadowColor: 'rgba(0,0,0,0.45)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  logoShadow: { shadowColor: '#000000', shadowOpacity: 0.35, shadowRadius: 6, shadowOffset: { width: 0, height: 1 } },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 16 },
  card: { backgroundColor: '#111118', overflow: 'hidden' },
  overlay: { alignItems: 'center' },
  stats: { flexDirection: 'row', alignItems: 'flex-start' },
  stat: { alignItems: 'center' },
  brand: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  center: { textAlign: 'center' },
  actions: { paddingHorizontal: 16, paddingTop: 12, gap: 12, borderTopWidth: 1 },
  row: { flexDirection: 'row', gap: 12 },
});
