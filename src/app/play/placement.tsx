import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourtMap } from '@/components/court/court-map';
import { CameraScene } from '@/components/hud/camera-scene';
import { ArMarker, CameraHint, HudIconButton } from '@/components/hud/hud';
import { Icon } from '@/components/icon/icon';
import { Button } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { usePortrait } from '@/features/play/use-orientation';
import { useTheme } from '@/theme/theme-provider';

/** B7 · Telefon yerleşimi: AR işaretçisi + kroki üzerinde hedef nokta. */
export default function Placement() {
  const { t } = useTranslation();
  usePortrait();
  const { colors } = useTheme();
  const { id, training } = useLocalSearchParams<{ id: string; training?: string }>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const mapW = width - 32 - 21;

  return (
    <View style={styles.flex}>
      <CameraScene width={width} height={height} showLines={false} />
      <View style={[styles.top, { top: insets.top + 8 }]}>
        <HudIconButton icon="close" label={t('common.close')} onPress={() => router.back()} />
        <Text variant="label/m" style={styles.white}>
          {t('setup.placementTitle')}
        </Text>
        <View style={{ width: 44 }} />
      </View>
      <View style={[styles.hint, { top: insets.top + 64 }]}>
        <CameraHint text={t('setup.walkToRing')} />
      </View>
      <View style={[styles.ar, { top: insets.top + 140 }]}>
        <ArMarker label={t('setup.placeHere')} />
      </View>
      <View style={[styles.sheet, { backgroundColor: colors['surface/raised'], paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={[styles.grabber, { backgroundColor: colors['border/subtle'] }]} />
        <View style={styles.sheetHead}>
          <Text variant="title/m">{t('setup.placementSheet')}</Text>
          <Tag kind="brand" icon="smartphone" label={t('setup.distance', { m: '2,4' })} />
        </View>
        <View style={[styles.courtWrap, { backgroundColor: colors['surface/sunken'] }]}>
          <CourtMap fallback="off" width={mapW} />
          <View style={[styles.phone, { backgroundColor: colors['brand/primary'], left: mapW / 2 - 16 + 10, bottom: 4 }]}>
            <Icon name="smartphone" size={18} color="brand/primary-on" />
          </View>
        </View>
        <View style={styles.tips}>
          {[t('setup.tip1'), t('setup.tip2'), t('setup.tip3')].map((tip) => (
            <View key={tip} style={styles.tip}>
              <View style={[styles.bullet, { backgroundColor: colors['brand/primary'] }]} />
              <Text variant="body/m" color="text/secondary" style={styles.flex1}>
                {tip}
              </Text>
            </View>
          ))}
        </View>
        <Button label={t('setup.placed')} onPress={() => router.replace({ pathname: '/play/verify', params: training ? { id, training } : { id } })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#05070F' },
  flex1: { flex: 1 },
  white: { color: '#FFFFFF' },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hint: { position: 'absolute', left: 16, right: 16 },
  ar: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, gap: 16, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  grabber: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center' },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  courtWrap: { paddingHorizontal: 10, paddingBottom: 24, alignItems: 'center' },
  phone: { position: 'absolute', width: 32, height: 32, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  tips: { gap: 10 },
  tip: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, marginTop: 7 },
});
