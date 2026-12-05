import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { formEngine, isMockFormEngine, type FormShot } from '@/features/form/form-engine';
import { useFormAnalysis } from '@/features/form/form-store';
import { usePortrait } from '@/features/play/use-orientation';

const MAX_SEC = 5;

/** Form analizi çekimi: video modunda 5 sn kayıt, canlı modda her şuttan sonra sonuç. Ses kaydedilmez. */
export default function FormCapture() {
  const { t } = useTranslation();
  usePortrait();
  const params = useLocalSearchParams<{ mode?: string }>();
  const live = params.mode === 'live';
  const [permission, request] = useCameraPermissions();

  if (!permission) return null;
  if (!permission.granted) {
    const denied = !permission.canAskAgain;
    return (
      <Screen
        gutter={24}
        contentGap={24}
        header={<NavBar backIcon="close" bare />}
        footer={
          <Button
            label={denied ? t('form.openSettings') : t('form.permissionAllow')}
            onPress={() => void (denied ? Linking.openSettings() : request())}
          />
        }>
        <HeroIcon icon="camera" tone={denied ? 'error' : 'brand'} />
        <Text variant="title/l" accessibilityRole="header">
          {t('form.permissionTitle')}
        </Text>
        <Text variant="body/m" color="text/secondary">
          {t('form.permissionBody')}
        </Text>
      </Screen>
    );
  }
  return <Capture live={live} />;
}

function Capture({ live }: { live: boolean }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const camera = useRef<CameraView>(null);
  const [cameraError, setCameraError] = useState(false);
  const [recording, setRecording] = useState(false);
  const [sec, setSec] = useState(0);
  const [shots, setShots] = useState<FormShot[]>([]);

  // Canlı mod: motor her şutta sonuç gönderir.
  useEffect(() => (live ? formEngine.startLive((s) => setShots((prev) => [...prev, s])) : undefined), [live]);

  const record = async () => {
    if (!camera.current) return;
    setSec(0);
    setRecording(true);
    try {
      const video = await camera.current.recordAsync({ maxDuration: MAX_SEC });
      if (video?.uri) {
        void useFormAnalysis.getState().analyze(video.uri);
        router.replace('/form/result');
      }
    } catch {
      setCameraError(true);
    } finally {
      setRecording(false);
    }
  };

  const openDetails = () => {
    useFormAnalysis.getState().setShots(shots);
    router.push('/form/result');
  };
  const last = shots.at(-1);

  return (
    <View style={styles.flex}>
      <CameraView
        ref={camera}
        style={StyleSheet.absoluteFill}
        facing="back"
        mode="video"
        mute
        videoStabilizationMode="off"
        onMountError={() => setCameraError(true)}
        onRecordingProgress={(e) => setSec(Math.min(MAX_SEC, Math.ceil(e.duration)))}
      />
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={() => router.back()} style={styles.round}>
          <Icon name="close" size={24} rawColor="#FFFFFF" />
        </Pressable>
        <View style={styles.pill}>
          <Text variant="label/s" style={{ color: '#FFFFFF' }}>
            {live ? t('form.modeLive') : t('form.modeVideo')}
          </Text>
        </View>
        <View style={styles.roundSpacer} />
      </View>

      <View pointerEvents="none" style={styles.guide}>
        <View style={styles.frame} />
        <Text variant="label/s" style={[styles.shadow, { color: '#FFFFFF' }]}>
          {cameraError ? t('form.cameraUnavailable') : t('form.frameHint')}
        </Text>
      </View>

      <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        {live ? (
          <View style={styles.liveCard}>
            {last ? (
              <>
                <View style={styles.liveRow}>
                  <View style={styles.flex}>
                    <Text variant="label/xs" style={{ color: '#CBD5E1' }}>
                      {`${t('form.liveLast')} · ${t('form.liveShots', { count: shots.length })}`}
                    </Text>
                    <Text variant="hud/label" style={{ color: '#FFFFFF' }}>
                      {last.score}
                    </Text>
                  </View>
                  <Button kind="secondary" label={t('form.liveDetails')} onPress={openDetails} />
                </View>
                <View style={styles.dots}>
                  {last.checks.map((c) => (
                    <View key={c.id} style={styles.dot}>
                      <Icon
                        name={c.grade === 'good' ? 'check-circle' : c.grade === 'fix' ? 'warning' : 'help'}
                        size={16}
                        rawColor={c.grade === 'good' ? '#C6FF3D' : c.grade === 'fix' ? '#FF5A1F' : '#94A3B8'}
                      />
                      <Text variant="label/xs" style={{ color: '#FFFFFF' }}>
                        {t(`form.checks.${c.id}`)}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              <Text variant="label/m" style={{ color: '#FFFFFF' }}>
                {t('form.liveWaiting')}
              </Text>
            )}
            {isMockFormEngine ? (
              <Text variant="body/s" style={{ color: '#94A3B8' }}>
                {t('form.mockNote')}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.recordWrap}>
            <Text variant="label/s" style={[styles.shadow, { color: '#FFFFFF' }]}>
              {recording ? t('form.recording', { sec }) : t('form.record')}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={recording ? t('form.stop') : t('form.record')}
              disabled={cameraError}
              onPress={() => (recording ? camera.current?.stopRecording() : void record())}
              style={[styles.recordOuter, cameraError && styles.disabled]}>
              <View style={recording ? styles.recordStop : styles.recordInner} />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(5,7,15,0.55)' },
  roundSpacer: { width: 44 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(5,7,15,0.55)' },
  guide: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  frame: { width: '58%', aspectRatio: 0.45, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.7)' },
  shadow: { textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 6 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16 },
  liveCard: { gap: 10, padding: 16, backgroundColor: 'rgba(5,7,15,0.8)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  dot: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  recordWrap: { alignItems: 'center', gap: 12 },
  recordOuter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  recordInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FF5A1F' },
  recordStop: { width: 28, height: 28, borderRadius: 4, backgroundColor: '#FF5A1F' },
  disabled: { opacity: 0.4 },
});
