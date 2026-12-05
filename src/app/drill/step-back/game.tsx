import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { CameraScene } from '@/components/hud/camera-scene';
import { HudPanel, ShotResult } from '@/components/hud/hud';
import { Icon } from '@/components/icon/icon';
import { Button } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import {
  formatDuration,
  STEP_BACK_BASKETS,
  STEP_BACK_STEPS,
  useStepBackBest,
  useStepBackGame,
  useStepBackRecords,
} from '@/features/drills/step-back';
import { useLandscape } from '@/features/play/use-orientation';
import { useTheme } from '@/theme/theme-provider';

const W = '#FFFFFF';
const CELLS = Array.from({ length: STEP_BACK_STEPS + 1 }, (_, i) => i);

/** Bir adım geri oyunu (yatay): konum merdiveni, süre, şut sayısı. */
export default function StepBackGame() {
  const { t } = useTranslation();
  useLandscape();
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const g = useStepBackGame();
  const best = useStepBackBest();
  const finish = useStepBackRecords((s) => s.finish);

  useEffect(() => {
    if (g.phase !== 'finished') return;
    finish({ timeMs: g.elapsedMs, shots: g.shots, at: new Date().toISOString() });
    router.replace('/drill/step-back/result');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.phase]);

  const lastBasket = g.made === STEP_BACK_BASKETS - 1;
  const where = g.position === 0 ? t('stepBack.layup') : t('stepBack.step', { n: g.position });
  const hint = lastBasket ? t('stepBack.finishLine') : g.direction === 'back' ? t('stepBack.goBack') : t('stepBack.goForward');

  return (
    <View style={styles.flex}>
      <CameraScene width={width} height={height} />
      <Pressable style={StyleSheet.absoluteFill} accessibilityLabel={t('game.tapToPause')} onPress={g.pause} />

      <View style={styles.tag} pointerEvents="none">
        <Tag kind="brand" icon="step-back" label={t('stepBack.title')} />
      </View>

      <HudPanel style={styles.left}>
        <Text variant="label/s" style={{ color: colors['game/miss'] }}>
          {t('stepBack.now')}
        </Text>
        <Text variant="hud/label" style={styles.white}>
          {where}
        </Text>
        <View style={styles.hintRow}>
          <Icon name={g.direction === 'back' ? 'caret-down' : 'caret-up'} size={18} rawColor={colors['game/make']} />
          <Text variant="label/m" style={{ color: colors['game/make'] }}>
            {hint}
          </Text>
        </View>
        <View style={styles.ladder} accessibilityElementsHidden>
          {CELLS.map((i) => {
            const active = i === g.position;
            return (
              <View
                key={i}
                style={[
                  styles.cell,
                  { borderColor: active ? colors['brand/primary'] : 'rgba(255,255,255,0.25)', backgroundColor: active ? colors['brand/primary'] : 'transparent' },
                ]}>
                <Text variant="label/xs" style={{ color: active ? W : colors['game/miss'] }}>
                  {i === 0 ? 'T' : String(i)}
                </Text>
              </View>
            );
          })}
        </View>
      </HudPanel>

      <HudPanel style={styles.right}>
        <Text variant="label/m" style={{ color: colors['game/miss'] }}>
          {t('stepBack.time')}
        </Text>
        <Text variant="hud/score" style={styles.white}>
          {formatDuration(g.elapsedMs)}
        </Text>
        <View style={styles.baseline}>
          <Text variant="label/s" style={{ color: colors['game/miss'] }}>
            {t('stepBack.baskets')}
          </Text>
          <Text variant="hud/label" style={styles.white}>{`${g.made}/${STEP_BACK_BASKETS}`}</Text>
        </View>
        <View style={styles.baseline}>
          <Text variant="label/s" style={{ color: colors['game/miss'] }}>
            {t('stepBack.shots')}
          </Text>
          <Text variant="hud/label" style={styles.white}>
            {String(g.shots)}
          </Text>
        </View>
        {best ? (
          <Text variant="body/s" style={{ color: colors['game/miss'] }}>
            {t('stepBack.recordToBeat', { time: formatDuration(best.timeMs), shots: best.shots })}
          </Text>
        ) : null}
      </HudPanel>

      {g.phase === 'playing' && g.lastShot ? (
        <View style={styles.bottom} pointerEvents="none">
          <ShotResult key={g.lastShot.id} kind={g.lastShot.made ? 'make' : 'miss'} label={g.lastShot.made ? t('game.make') : t('game.miss')} />
        </View>
      ) : null}

      {g.phase === 'countdown' ? (
        <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors['surface/hud'] }]} pointerEvents="none">
          <Text variant="hud/label" style={{ color: colors['game/make'] }}>
            {t('game.getReady')}
          </Text>
          <Text variant="hud/score" style={styles.countdown} accessibilityLiveRegion="assertive">
            {String(g.countdown)}
          </Text>
          <Text variant="title/s" style={styles.white}>
            {t('stepBack.layup')}
          </Text>
        </View>
      ) : null}

      {g.phase === 'paused' ? (
        <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors['surface/hud'] }]}>
          <View style={[styles.modal, { backgroundColor: colors['surface/raised'] }]}>
            <Text variant="title/l">{t('game.paused')}</Text>
            <Text variant="body/m" color="text/tertiary">
              {t('stepBack.pausedStatus', { made: g.made, total: STEP_BACK_BASKETS, time: formatDuration(g.elapsedMs) })}
            </Text>
            <Button label={t('game.resume')} leadingIcon="play-fill" onPress={g.resume} style={styles.stretch} />
            <Button kind="outline" label={t('game.restart')} onPress={() => router.replace('/drill/step-back/game')} style={styles.stretch} />
            <Button kind="text" label={t('game.quit')} onPress={() => router.back()} style={styles.selfCenter} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#05070F' },
  white: { color: W },
  tag: { position: 'absolute', top: 16, left: 60 },
  left: { position: 'absolute', left: 60, top: 52, width: 320, gap: 6 },
  right: { position: 'absolute', right: 60, top: 52, minWidth: 220, alignItems: 'flex-end', gap: 6 },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ladder: { flexDirection: 'row', gap: 4, marginTop: 8 },
  cell: { width: 26, height: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  baseline: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 16, alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  countdown: { color: W, fontSize: 200, lineHeight: 200 },
  modal: { width: 380, padding: 24, gap: 12, alignItems: 'center', borderRadius: 4 },
  stretch: { alignSelf: 'stretch' },
  selfCenter: { alignSelf: 'center' },
});
