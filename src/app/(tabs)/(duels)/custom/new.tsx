import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { CourtMap, type ZoneState } from '@/components/court/court-map';
import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterChip } from '@/components/ui/filter-chip';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentControl } from '@/components/ui/segment-control';
import { SelectChip } from '@/components/ui/select-chip';
import { StatBox } from '@/components/ui/stat-box';
import { Stepper } from '@/components/ui/stepper';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { ToggleRow } from '@/components/ui/toggle';
import type { Playable, Step } from '@/data/catalog';
import { ZONES, zoneLabel, type ZoneCode } from '@/data/zones';
import { useCustomChallenges } from '@/features/custom/custom-store';
import { autoDifficulty } from '@/features/custom/difficulty';
import { useTheme } from '@/theme/theme-provider';

// Seçenekler (docs/07 §5.5).
const MAX_STEPS = 11;
const MAX_SHOTS_PER_STEP = 10;
const MAX_TOTAL_SHOTS = 50;
const TIME_LIMITS = [0, 60, 120, 180, 300];
const DURATIONS = [30, 60, 90, 120];

/** D5 · Özel challenge oluşturucu (Premium). */
export default function CustomBuilder() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const add = useCustomChallenges((s) => s.add);
  const [type, setType] = useState<'shots' | 'timed'>('shots');
  const [steps, setSteps] = useState<Step[]>([]);
  const [zones, setZones] = useState<ZoneCode[]>([]);
  const [limit, setLimit] = useState('0');
  const [duration, setDuration] = useState(60);
  const [noRepeat, setNoRepeat] = useState(false);
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const total = steps.reduce((n, s) => n + s.shots, 0);
  const max = steps.reduce((n, s) => n + s.shots * ZONES[s.zone].value, 0);

  const onZone = (z: ZoneCode) => {
    if (type === 'timed') setZones((l) => (l.includes(z) ? l.filter((x) => x !== z) : [...l, z]));
    else if (steps.length < MAX_STEPS && total < MAX_TOTAL_SHOTS) setSteps((l) => [...l, { zone: z, shots: Math.min(5, MAX_TOTAL_SHOTS - total) }]);
  };

  const states: Partial<Record<ZoneCode, ZoneState>> = {};
  for (const z of type === 'timed' ? zones : steps.map((s) => s.zone)) states[z] = 'active';

  const errors = {
    content: type === 'shots' ? (!steps.length ? t('custom.needSteps') : undefined) : !zones.length ? t('custom.needZones') : undefined,
    name: !name.trim() ? t('custom.needName') : undefined,
  };

  const draft: Playable =
    type === 'shots'
      ? { id: 'ozel-taslak', type: 'CHALLENGE', name: name.trim(), description: steps.map((s) => zoneLabel(s.zone)).join(', '), difficulty: 'ORTA', steps, timeLimitSec: Number(limit) || undefined }
      : { id: 'ozel-taslak', type: 'ZAMANA_KARSI', name: name.trim(), description: `${duration} sn`, difficulty: 'ORTA', durationSec: duration, allowedZones: zones, noRepeatZone: noRepeat };
  // Zorluk docs/07 §6'ya göre otomatik (sunucu da aynı kuralla hesaplar).
  const difficulty = (type === 'shots' ? steps.length : zones.length) ? autoDifficulty(draft) : undefined;

  const save = async () => {
    setSubmitted(true);
    if (errors.content || errors.name || saving) return;
    setSaving(true);
    // Sahte modda yerel id; gerçekte sunucu "c-…" id'si verir.
    const r = await add({ ...draft, id: `ozel-${Date.now()}`, difficulty: difficulty ?? 'ORTA' });
    setSaving(false);
    if (r.id) router.replace('/custom');
    else if (r.error === 'premiumRequired') router.replace({ pathname: '/premium', params: { reason: 'custom', next: '/custom/new' } });
    else Alert.alert(t('profile.actionFailed'), r.error === 'rateLimited' ? t('auth.rateLimited') : undefined);
  };

  return (
    <Screen header={<NavBar title={t('custom.title')} />} footer={<Button label={t('custom.save')} disabled={saving} onPress={() => void save()} />} contentGap={20}>
      <Tag kind="brand" icon="crown" label={t('rankings.premium')} />
      <SegmentControl
        value={type}
        onChange={setType}
        options={[
          { value: 'shots', label: t('custom.typeShots') },
          { value: 'timed', label: t('custom.typeTimed') },
        ]}
      />

      <View style={styles.gap8}>
        <SectionHeader title={type === 'timed' ? t('custom.allowedTitle', { count: zones.length }) : t('custom.zonesTitle')} />
        <Card kind="row" style={styles.court}>
          <CourtMap states={states} onZonePress={onZone} />
        </Card>
        <Text variant="body/s" color={submitted && errors.content ? 'game/invalid' : 'text/tertiary'}>
          {submitted && errors.content ? errors.content : type === 'timed' ? t('custom.allowedHint') : t('custom.zonesHint')}
        </Text>
      </View>

      {type === 'shots' ? (
        <View style={styles.gap6}>
          <SectionHeader title={t('custom.steps', { count: steps.length })} />
          {steps.map((s, i) => (
            <Card key={`${s.zone}-${i}`} kind="row" style={styles.step}>
              <View style={[styles.index, { backgroundColor: colors['surface/sunken'] }]}>
                <Text variant="label/s">{String(i + 1)}</Text>
              </View>
              <Text variant="body/l" style={styles.flex}>
                {zoneLabel(s.zone)}
              </Text>
              <Stepper
                label={t('custom.shotsFor', { zone: zoneLabel(s.zone) })}
                value={s.shots}
                min={1}
                max={Math.min(MAX_SHOTS_PER_STEP, s.shots + (MAX_TOTAL_SHOTS - total))}
                onChange={(v) => setSteps((l) => l.map((x, j) => (j === i ? { ...x, shots: v } : x)))}
              />
              <Pressable accessibilityRole="button" accessibilityLabel={t('custom.removeStep', { zone: zoneLabel(s.zone) })} hitSlop={8} onPress={() => setSteps((l) => l.filter((_, j) => j !== i))}>
                <Icon name="close" size={20} color="text/tertiary" />
              </Pressable>
            </Card>
          ))}
          <Text variant="body/s" color="text/tertiary">
            {t('custom.total', { count: total })}
          </Text>
        </View>
      ) : (
        <View style={styles.gap8}>
          <SectionHeader title={t('custom.duration')} />
          <View style={styles.chips}>
            {DURATIONS.map((d) => (
              <FilterChip key={d} label={t('custom.seconds', { count: d })} selected={duration === d} onPress={() => setDuration(d)} />
            ))}
          </View>
        </View>
      )}

      <View style={styles.gap12}>
        <SectionHeader title={t('custom.settings')} />
        {type === 'shots' ? (
          <View style={styles.timeRow}>
            <Text variant="body/l">{t('custom.timeLimit')}</Text>
            <SelectChip
              title={t('custom.timeLimit')}
              value={limit}
              onChange={setLimit}
              options={TIME_LIMITS.map((s) => ({ value: String(s), label: s ? t('custom.minutes', { count: s / 60 }) : t('custom.none') }))}
            />
          </View>
        ) : (
          <ToggleRow label={t('custom.noRepeat')} description={t('custom.noRepeatDesc')} value={noRepeat} onChange={setNoRepeat} />
        )}
        <TextField
          label={t('custom.name')}
          placeholder={t('custom.namePlaceholder')}
          value={name}
          onChangeText={setName}
          maxLength={30}
          helper={`${name.length} / 30`}
          error={submitted ? errors.name : undefined}
        />
      </View>

      <View style={styles.gap8}>
        <SectionHeader title={t('custom.preview')} />
        <View style={styles.row}>
          {type === 'shots' ? (
            <>
              <StatBox label={t('custom.maxScore')} value={String(max)} />
              <StatBox label={t('custom.difficulty')} value={difficulty ? t(`common.difficulty.${difficulty}`) : '—'} />
              <StatBox label={t('custom.shots')} value={String(total)} />
            </>
          ) : (
            <>
              <StatBox label={t('custom.duration')} value={t('custom.seconds', { count: duration })} />
              <StatBox label={t('custom.zones')} value={String(zones.length)} />
              <StatBox label={t('custom.difficulty')} value={difficulty ? t(`common.difficulty.${difficulty}`) : '—'} />
            </>
          )}
        </View>
        <Text variant="body/s" color="text/tertiary">
          {t('custom.previewNote')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap6: { gap: 6 },
  gap8: { gap: 8 },
  gap12: { gap: 12 },
  row: { flexDirection: 'row', gap: 8 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  court: { alignItems: 'center', paddingVertical: 10 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingLeft: 12, paddingRight: 10 },
  index: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
