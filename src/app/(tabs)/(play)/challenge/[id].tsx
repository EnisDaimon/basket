import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, Share, StyleSheet, View } from 'react-native';

import { StepRow } from '@/components/cards/step-row';
import { CourtMap } from '@/components/court/court-map';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { maxScore, totalShots } from '@/data/catalog';
import { findAnyPlayable as findPlayable } from '@/features/custom/custom-store';
import { startGame } from '@/features/play/start';
import { useSystem } from '@/features/system/system-store';
import { MOCK_RANKS } from '@/data/mock-player';
import { useChallengeRanks } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAttemptCount, useBestLabel } from '@/features/game/player-data';
import { ZONES, zoneLabel, type ZoneCode } from '@/data/zones';
import { mmss } from '@/features/play/format';
import { useTheme } from '@/theme/theme-provider';

/** B4 · Challenge / görev detayı: adımlar, maks. skor, en iyi skorum, sıralama özeti, Oyna, Düello. */
export default function ChallengeDetail() {
  const { t } = useTranslation();
  const online = useSystem((s) => s.online);
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = findPlayable(id ?? '');
  const bestOf = useBestLabel();
  const attemptCount = useAttemptCount(id ?? '');
  const liveRanks = useChallengeRanks(id ?? '', isSupabaseConfigured);
  if (!p) return <Redirect href="/" />;
  const best = bestOf(p);
  const fmtRank = (r: number | null | undefined) => (r != null ? `#${r.toLocaleString('tr-TR')}` : '—');
  const ranks = isSupabaseConfigured ? { city: fmtRank(liveRanks?.city), country: fmtRank(liveRanks?.country), league: fmtRank(liveRanks?.league) } : MOCK_RANKS;

  const isC = p.type === 'CHALLENGE';
  const used = new Set<ZoneCode>(isC ? p.steps.map((s) => s.zone) : p.allowedZones);
  const states = Object.fromEntries([...used].map((z) => [z, 'active' as const]));

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar
        title={isC ? t('detail.title') : t('detail.timeTitle')}
        action={{ icon: 'share', label: t('common.share'), onPress: () => void Share.share({ message: `${p.name} · Basket` }) }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.gap8}>
          <View style={styles.row}>
            <Tag label={t(`common.difficulty.${p.difficulty}`)} />
            <Tag
              label={isC ? t('detail.tagSteps', { steps: p.steps.length, shots: totalShots(p) }) : t('detail.tagTime', { sec: p.durationSec })}
              icon={isC ? 'target' : 'timer'}
              iconColor="state/success"
            />
          </View>
          <Text variant="display" accessibilityRole="header">
            {p.name}
          </Text>
          <Text variant="body/m" color="text/tertiary">
            {`${p.description} ${isC ? t('detail.voiceNote') : ''}`.trim()}
          </Text>
        </View>

        <Card kind="row" style={styles.court}>
          <CourtMap states={states} fallback="off" />
        </Card>

        <View style={styles.gap8}>
          <SectionHeader title={isC ? t('detail.steps') : t('detail.zones')} />
          {isC
            ? p.steps.map((s, i) => (
                <StepRow key={`${s.zone}-${i}`} index={i + 1} zone={zoneLabel(s.zone)} meta={t('detail.perShot', { points: ZONES[s.zone].value })} shots={s.shots} />
              ))
            : [...used].map((z, i) => <StepRow key={z} index={i + 1} zone={zoneLabel(z)} meta={t('detail.perShot', { points: ZONES[z].value })} />)}
        </View>

        <View style={styles.gap8}>
          <SectionHeader title={t('detail.yourScores')} />
          <View style={styles.row}>
            {isC ? <StatBox label={t('detail.maxScore')} value={String(maxScore(p))} /> : <StatBox label={t('detail.duration')} value={mmss(p.durationSec)} />}
            <StatBox label={t('common.yourBest')} value={best ?? '—'} />
            <StatBox label={t('detail.attempts')} value={String(attemptCount)} />
          </View>
        </View>

        <View style={styles.gap8}>
          <SectionHeader title={t('detail.ranking')} actionLabel={t('common.all')} onAction={() => router.push('/siralama')} />
          <View style={styles.row}>
            <StatBox label={t('detail.inCity')} value={ranks.city} />
            <StatBox label={t('detail.inCountry')} value={ranks.country} />
            <StatBox label={t('detail.inLeague')} value={ranks.league} />
          </View>
        </View>
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button kind="outline" label={t('detail.duel')} leadingIcon="sword" fill onPress={() => router.push({ pathname: '/duel/send', params: { challenge: p.id } })} />
        <Button label={online ? t('detail.play') : t('system.playTraining')} leadingIcon="video" fill onPress={() => startGame(p.id)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 20, paddingBottom: 24 },
  gap8: { gap: 8 },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  court: { alignItems: 'center', paddingVertical: 10 },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
});
