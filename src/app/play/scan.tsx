import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CameraScene } from '@/components/hud/camera-scene';
import { CheckItem, HudIconButton, HudPanel, ProgressBar } from '@/components/hud/hud';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { usePortrait } from '@/features/play/use-orientation';

// MOCK: tarama ilerlemesi ve tespitler BasketVision'dan olay olarak gelecek (docs/06 §2).

/** B6 · Saha tarama. */
export default function Scan() {
  const { t } = useTranslation();
  usePortrait();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(0.1);

  useEffect(() => {
    if (progress >= 1) {
      const done = setTimeout(() => router.replace({ pathname: '/play/placement', params: { id } }), 700);
      return () => clearTimeout(done);
    }
    const tick = setTimeout(() => setProgress((p) => Math.min(p + 0.06, 1)), 250);
    return () => clearTimeout(tick);
  }, [progress, id]);

  const checks = [
    [t('setup.chkHoop'), 0.2],
    [t('setup.chkBaseline'), 0.4],
    [t('setup.chkFreeThrow'), 0.6],
    [t('setup.chkThree'), 0.95],
  ] as const;

  return (
    <View style={styles.flex}>
      <CameraScene width={width} height={height} detected missingRight3={progress < 0.95} />
      <View style={[styles.top, { top: insets.top + 8 }]}>
        <HudIconButton icon="close" label={t('common.close')} onPress={() => router.back()} />
        <Text variant="label/m" style={styles.white}>
          {t('setup.scanTitle')}
        </Text>
        <HudIconButton icon="info" label={t('setup.scanHint')} onPress={() => {}} />
      </View>
      <HudPanel style={[styles.panel, { bottom: insets.bottom + 16 }]}>
        <Text variant="title/s" style={styles.white}>
          {t('setup.scanHint')}
        </Text>
        <View style={styles.progress}>
          <ProgressBar value={progress} />
          <Text variant="label/s" style={styles.white}>{`%${Math.round(progress * 100)}`}</Text>
        </View>
        <View style={styles.checks}>
          {checks.map(([label, at]) => (
            <CheckItem key={label} label={label} state={progress >= at ? 'done' : 'pending'} />
          ))}
        </View>
        {__DEV__ ? (
          <Button kind="text" label="Simüle: çizgi bulunamadı" onPress={() => router.replace({ pathname: '/play/training', params: { id, reason: 'lines' } })} />
        ) : null}
      </HudPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#05070F' },
  white: { color: '#FFFFFF' },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  panel: { position: 'absolute', left: 16, right: 16 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checks: { gap: 8 },
});
