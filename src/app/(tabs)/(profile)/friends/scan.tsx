import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HudIconButton, HudPanel } from '@/components/hud/hud';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { parseInvite } from '@/features/friends/invite';
import { useTheme } from '@/theme/theme-provider';

/** E5 · QR tara: arkadaşın davet QR'ını okut → oyuncu profili. */
export default function ScanQr() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [permission, request] = useCameraPermissions();
  const [invalid, setInvalid] = useState(false);
  const handled = useRef(false);

  const onScan = ({ data }: BarcodeScanningResult) => {
    if (handled.current) return;
    const code = parseInvite(data);
    if (!code) return setInvalid(true);
    handled.current = true;
    router.replace({ pathname: '/i/[code]', params: { code } });
  };

  return (
    <View style={styles.flex}>
      {permission?.granted ? (
        <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScan} />
      ) : null}
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <HudIconButton icon="close" label={t('common.close')} onPress={() => router.back()} />
      </View>
      <View style={styles.center}>
        <View style={[styles.frame, { borderColor: colors['brand/primary'] }]} />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
        {permission && !permission.granted ? (
          <HudPanel>
            <Text variant="body/m" style={styles.white}>
              {t('friends.scanNoPermission')}
            </Text>
            <Button label={t('friends.allowCamera')} onPress={() => void request()} />
          </HudPanel>
        ) : (
          <HudPanel>
            <Text variant="body/m" color={invalid ? 'game/invalid' : undefined} style={invalid ? undefined : styles.white} accessibilityLiveRegion="polite">
              {invalid ? t('friends.invalidQr') : t('friends.scanHint')}
            </Text>
          </HudPanel>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#05070F' },
  white: { color: '#FFFFFF' },
  top: { paddingHorizontal: 16, flexDirection: 'row' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 240, height: 240, borderWidth: 3 },
  bottom: { paddingHorizontal: 16 },
});
