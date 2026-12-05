import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ShotRow } from '@/components/cards/profile-parts';
import { CourtMap } from '@/components/court/court-map';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { ATTEMPT_SHOTS } from '@/data/mock-profile';
import { ZONES, zoneLabel, type ZoneCode } from '@/data/zones';
import { findAnyPlayable } from '@/features/custom/custom-store';
import type { ShotEvent } from '@/features/game/game-service';
import { useHistory } from '@/features/game/player-data';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

type Row = { index?: number; zone: ZoneCode | null; result: 'make' | 'miss' | 'invalid'; points: number };

/** Şut olaylarını döküm satırlarına çevirir: sayılan şutlar numaralanır, sayılmayanlar "—". */
function toRows(events: ShotEvent[]): Row[] {
  let n = 0;
  return events.map((e) =>
    e.valid && e.zone
      ? { index: ++n, zone: e.zone, result: e.made ? 'make' : 'miss', points: e.made ? ZONES[e.zone].value : 0 }
      : { zone: e.zone, result: 'invalid', points: 0 },
  );
}

/** E3 · Deneme detayı: skor özeti, bölge krokisi, şut şut döküm. */
export default function Attempt() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useHistory().find((h) => h.attemptId === id);
  const p = item && findAnyPlayable(item.playableId);
  // Sahte modda bütün denemeler aynı örnek şut listesini gösterir.
  const [rows, setRows] = useState<Row[] | undefined>(supabase ? undefined : ATTEMPT_SHOTS);

  useEffect(() => {
    if (!supabase || !id) return;
    let cancelled = false;
    void supabase
      .from('attempts')
      .select('shots')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setRows(toRows((data?.shots as ShotEvent[] | undefined) ?? []));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!item || !p) return <Redirect href="/history" />;

  const list = rows ?? [];
  const counted = list.filter((s) => s.result !== 'invalid');
  const made = counted.filter((s) => s.result === 'make').length;
  const invalid = list.length - counted.length;
  const zones = [...new Set(counted.map((s) => s.zone as ZoneCode))];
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
          <StatBox label={t('profile.accuracy')} value={counted.length ? `%${Math.round((made / counted.length) * 100)}` : '—'} />
          <StatBox label={t('profile.invalidCount')} value={String(invalid)} />
        </View>
      </Card>
      <View style={styles.map}>
        <CourtMap states={states} fallback="off" width={320} />
      </View>
      <View>
        <SectionHeader title={t('profile.shotByShot')} />
        {!rows ? (
          <ActivityIndicator color={colors['brand/primary']} style={styles.loading} />
        ) : (
          <View style={styles.shots}>
            {list.map((s, i) => (
              <ShotRow
                key={i}
                index={s.index}
                zone={s.zone ? zoneLabel(s.zone) : t('profile.outOfZone')}
                result={s.result}
                label={t(`profile.${s.result}`)}
                detail={s.result === 'invalid' ? t('profile.line') : `+${s.points}`}
              />
            ))}
          </View>
        )}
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
  loading: { marginTop: 16 },
});
