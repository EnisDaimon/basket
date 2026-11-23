import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ProfileHeader } from '@/components/cards/profile-parts';
import { SessionRow } from '@/components/cards/session-row';
import { Icon } from '@/components/icon/icon';
import { TopBar } from '@/components/navigation/top-bar';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { HISTORY, ME } from '@/data/mock-profile';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { playableIcon } from '@/features/duels/format';
import { useFriends } from '@/features/friends/friend-store';
import { useTheme } from '@/theme/theme-provider';

import { Badges, BestScores, Totals } from '@/features/profile/profile-sections';
import { useMyBests, useTotals } from '@/features/game/player-data';
import { useMe } from '@/features/profile/use-me';
import { periodLabel, useMyBadges, useMyCityRank } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { Badge } from '@/data/mock-profile';

/** E1 · Profil: kimlik, toplamlar, sezon rozetleri, en iyi skorlar, son oyunlar. */
export default function MyProfile() {
  const { t } = useTranslation();
  const me = useMe();
  const totals = useTotals();
  const bests = useMyBests();
  const cityRank = useMyCityRank(isSupabaseConfigured);
  const myBadges = useMyBadges(isSupabaseConfigured);
  const MEDALS = ['gold', 'silver', 'bronze'] as const;
  // Sezon rozetleri: en yeni 3 (C). Kapsam şehir adı ya da Türkiye.
  const badges: Badge[] = isSupabaseConfigured
    ? (myBadges ?? []).slice(0, 3).map((b) => ({ medal: MEDALS[b.rank - 1] ?? 'bronze', season: periodLabel(b.period), rank: b.rank, scope: b.city ?? 'Türkiye' }))
    : ME.badges;
  const rankLabel = isSupabaseConfigured ? (cityRank != null ? ` · #${cityRank}` : '') : ` · #${ME.cityRank}`;
  const { colors } = useTheme();
  const friendCount = useFriends((s) => s.friendCount);
  const requestCount = useFriends((s) => s.incoming.length);

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <TopBar
        title={t('profile.title')}
        right={
          <Pressable accessibilityRole="button" accessibilityLabel={t('profile.settings')} onPress={() => router.push('/settings')} style={styles.iconBtn}>
            <Icon name="settings" size={22} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileHeader
          name={me.name}
          handle={me.handle}
          city={`${me.city}${rankLabel}`}
          actions={
            <>
              <Button kind="outline" fill label={t('profile.editProfile')} leadingIcon="edit" onPress={() => router.push('/settings/edit')} />
              <Button
                kind="outline"
                fill
                label={t('profile.friends', { count: friendCount })}
                leadingIcon="group"
                onPress={() => router.push({ pathname: '/friends', params: requestCount ? { tab: 'requests' } : {} })}
              />
            </>
          }
        />
        <Totals totals={totals} />
        <Badges badges={badges} />
        <BestScores bests={bests} />
        <View style={styles.gap8}>
          <SectionHeader title={t('profile.recentGames')} actionLabel={t('common.all')} onAction={() => router.push('/history')} />
          {HISTORY.slice(0, 3).map((h) => {
            const p = findAnyPlayable(h.playableId);
            if (!p) return null;
            const { icon, tone } = playableIcon(p);
            return (
              <SessionRow
                key={h.attemptId}
                title={p.name}
                meta={`${h.day} · ${h.when}`}
                score={h.score}
                label={h.label}
                success={h.success}
                icon={icon}
                tone={tone}
                onPress={() => router.push({ pathname: '/attempt/[id]', params: { id: h.attemptId } })}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 24, paddingBottom: 32 },
  gap8: { gap: 8 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
