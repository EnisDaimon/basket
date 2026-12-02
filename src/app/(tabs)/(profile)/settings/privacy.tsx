import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentControl } from '@/components/ui/segment-control';
import { Text } from '@/components/ui/text';
import { ToggleRow } from '@/components/ui/toggle';
import { exportMyData } from '@/features/profile/profile-service';
import { useSettings, useSettingsLoad } from '@/features/settings/settings-store';
import { isSupabaseConfigured } from '@/lib/supabase';

/** E9 · Gizlilik: profil görünürlüğü, analitik, veri indirme (KVKK). */
export default function Privacy() {
  const { t } = useTranslation();
  const { privateProfile, setPrivate, analytics, setAnalytics } = useSettings();
  useSettingsLoad();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const download = async () => {
    if (!isSupabaseConfigured) return;
    setBusy(true);
    setFailed(false);
    const res = await exportMyData().catch(() => ({ error: 'network' as const }));
    setBusy(false);
    setFailed(!!res.error);
  };
  const points = privateProfile ? ['priv1', 'priv2', 'priv3'] : ['pub1', 'pub2', 'pub3'];

  return (
    <Screen header={<NavBar title={t('settings.privacyTitle')} />} contentGap={24}>
      <View style={styles.gap8}>
        <SectionHeader title={t('settings.visibility')} />
        <SegmentControl
          value={privateProfile ? 'private' : 'public'}
          onChange={(v) => setPrivate(v === 'private')}
          options={[
            { value: 'public', label: t('settings.visibilityPublic') },
            { value: 'private', label: t('settings.visibilityPrivate') },
          ]}
        />
        <Card kind="row" style={styles.info}>
          <Text variant="label/s">{t(privateProfile ? 'settings.privateTitle' : 'settings.publicTitle')}</Text>
          {points.map((k) => (
            <View key={k} style={styles.point}>
              <Icon name="check" size={18} color="state/success" />
              <Text variant="body/m" color="text/secondary" style={styles.flex}>
                {t(`settings.${k}`)}
              </Text>
            </View>
          ))}
          <View style={styles.point}>
            <Icon name="info" size={18} color="text/tertiary" />
            <Text variant="body/s" color="text/tertiary" style={styles.flex}>
              {t('settings.leagueNote')}
            </Text>
          </View>
        </Card>
      </View>
      <View style={styles.gap8}>
        <SectionHeader title={t('settings.analytics')} />
        <ToggleRow label={t('settings.analyticsLabel')} description={t('settings.analyticsDesc')} value={analytics} onChange={setAnalytics} />
      </View>
      <View style={styles.gap8}>
        <SectionHeader title={t('settings.yourData')} />
        <Text variant="body/s" color="text/tertiary">
          {t('settings.downloadNote')}
        </Text>
        <Button
          kind="outline"
          label={busy ? t('settings.downloadPreparing') : t('settings.download')}
          leadingIcon="download"
          disabled={busy}
          onPress={() => void download()}
        />
        {failed ? (
          <Text variant="body/s" color="game/invalid" accessibilityLiveRegion="polite">
            {t('settings.downloadFailed')}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap8: { gap: 8 },
  info: { padding: 16, gap: 10, marginTop: 4 },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
});
