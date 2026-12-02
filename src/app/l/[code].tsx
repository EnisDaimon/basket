import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { StatBox } from '@/components/ui/stat-box';
import { Text } from '@/components/ui/text';
import { LEAGUE_MAX_MEMBERS, previewInvite as mockPreview } from '@/data/mock-rankings';
import { joinLeague, previewInvite, type InvitePreview } from '@/features/rankings/rankings-service';
import { askNotificationsOnce } from '@/features/system/system-store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/**
 * C7 · Davetle lige katılma onayı. Derin bağlantı: basket.app/l/<kod> (docs/03 §2).
 * Oturum yokken gelen link kayıt/giriş sonrası buraya döner (features/auth/pending-link).
 */
export default function JoinLeague() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  const live = isSupabaseConfigured;
  const [inv, setInv] = useState<InvitePreview | undefined>(() => {
    if (live) return undefined;
    const m = mockPreview(code);
    return { valid: true, leagueId: 'cumartesi-ekibi', name: m.name, owner: m.owner, members: m.members, max: LEAGUE_MAX_MEMBERS, full: m.full, member: false };
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/siralama'));

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    void previewInvite(code).then((res) => {
      if (!cancelled) setInv(res.data ?? { valid: false });
    });
    return () => {
      cancelled = true;
    };
  }, [code, live]);

  const openLeague = (id: string) => router.replace({ pathname: '/league/[id]', params: { id } });

  const join = async () => {
    if (!inv?.valid) return;
    if (!live) {
      router.replace('/siralama');
      askNotificationsOnce();
      return;
    }
    if (inv.member) return openLeague(inv.leagueId);
    setBusy(true);
    const res = await joinLeague(code);
    setBusy(false);
    if (res.data) {
      openLeague(res.data);
      askNotificationsOnce();
    } else {
      setError(t(res.error === 'leagueFull' ? 'rankings.full' : res.error === 'invalidInvite' ? 'rankings.inviteInvalid' : 'rankings.joinFailed'));
    }
  };

  if (!inv) {
    return (
      <Screen gutter={24} header={<NavBar backIcon="close" bare onBack={close} />}>
        <ActivityIndicator color={colors['brand/primary']} />
      </Screen>
    );
  }

  if (!inv.valid) {
    return (
      <Screen gutter={24} contentGap={20} header={<NavBar backIcon="close" bare onBack={close} />} footer={<Button kind="outline" label={t('rankings.close')} onPress={close} />}>
        <HeroIcon icon="group" />
        <Text variant="body/m" color="text/secondary">
          {t('rankings.inviteInvalid')}
        </Text>
      </Screen>
    );
  }

  return (
    <Screen
      gutter={24}
      contentGap={20}
      header={<NavBar backIcon="close" bare onBack={close} />}
      footer={
        <>
          <Button label={inv.member ? t('rankings.openLeague') : t('rankings.join')} disabled={(inv.full && !inv.member) || busy} onPress={() => void join()} />
          <Button kind="text" label={inv.full ? t('rankings.close') : t('rankings.notNow')} style={styles.center} onPress={close} />
        </>
      }>
      <HeroIcon icon="group" />
      <View style={styles.gap8}>
        <Text variant="label/s" color="brand/primary">
          {t('rankings.joinEyebrow')}
        </Text>
        <Text variant="display" accessibilityRole="header">
          {inv.name}
        </Text>
        <Text variant="body/m" color="text/secondary">
          {inv.member ? t('rankings.alreadyMember') : t('rankings.joinBody', { owner: inv.owner })}
        </Text>
      </View>
      <View style={styles.stats}>
        <StatBox label={t('rankings.memberCount')} value={`${inv.members}/${inv.max}`} />
        <StatBox label={t('rankings.founder')} value={inv.owner} />
      </View>
      {(inv.full && !inv.member) || error ? (
        <View style={[styles.full, { backgroundColor: colors['brand/primary-subtle'], borderColor: colors['game/invalid'] }]} accessibilityLiveRegion="polite">
          <Icon name="warning" size={20} color="game/invalid" />
          <Text variant="body/m" style={styles.flex}>
            {error ?? t('rankings.full')}
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignSelf: 'center' },
  gap8: { gap: 8 },
  stats: { flexDirection: 'row', gap: 8 },
  full: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderWidth: 1 },
});
