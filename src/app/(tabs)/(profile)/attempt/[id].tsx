import { Redirect, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ShotRow } from '@/components/cards/profile-parts';
import { CourtMap } from '@/components/court/court-map';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { ATTEMPT_SHOTS, HISTORY } from '@/data/mock-profile';
import { zoneLabel, type ZoneCode } from '@/data/zones';
import { findAnyPlayable } from '@/features/custom/custom-store';

/** E3 · Deneme detayı: skor özeti, bölge krokisi, şut şut döküm. MOCK: tüm denemeler aynı şut listesini gösterir. */
export default function Attempt() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = HISTORY.find((h) => h.attemptId === id);
  const p = item && findAnyPlayable(item.playableId);
  if (!item || !p) return <Redirect href="/history" />;

  const counted = ATTEMPT_SHOTS.filter((s) => s.result !== 'invalid');
  const made = counted.filter((s) => s.result === 'make').length;
  const invalid = ATTEMPT_SHOTS.length - counted.length;
  const zones = [...new Set(ATTEMPT_SHOTS.map((s) => s.zone))];
  const states = Object.fromEntries(zones.map((z) => [z, 'done'])) as Partial<Record<ZoneCode, 'done'>>;

  return (
    <Screen header={<NavBar title={t('profile.attemptTitle')} />} contentGap={20}>
      <Card kind="row" style={styles.summary}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <Text variant="title/m">{p.name}</Text>
            <Text variant="body/s" color="text/tertiary">{`${item.day} · ${item.when}`}</Text>
          </View>
          {item.training ? <Tag label={t('profile.training')} /> : null}
        </View>
        <Text variant="display" color={item.success ? 'state/success' : 'text/primary'}>
          {item.score}
        </Text>
        <View style={styles.row}>
          <StatBox label={t('profile.made')} value={`${made}/${counted.length}`} />
          <StatBox label={t('profile.accuracy')} value={`%${Math.round((made / counted.length) * 100)}`} />
          <StatBox label={t('profile.invalidCount')} value={String(invalid)} />
        </View>
      </Card>
      <View style={styles.map}>
        <CourtMap states={states} fallback="off" width={320} />
      </View>
      <View>
        <SectionHeader title={t('profile.shotByShot')} />
        <View style={styles.shots}>
          {ATTEMPT_SHOTS.map((s, i) => (
            <ShotRow
              key={i}
              index={s.index}
              zone={zoneLabel(s.zone)}
              result={s.result}
              label={t(`profile.${s.result}`)}
              detail={s.result === 'invalid' ? t('profile.line') : `+${s.points}`}
            />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: { padding: 16, gap: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  map: { alignItems: 'center' },
  shots: { marginTop: 8 },
});
