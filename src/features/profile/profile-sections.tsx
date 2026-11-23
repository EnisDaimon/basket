import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ChallengeListItem } from '@/components/cards/challenge-list-item';
import { SeasonBadge } from '@/components/cards/profile-parts';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import type { Badge, PlayerProfile } from '@/data/mock-profile';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { playableIcon } from '@/features/duels/format';

// E1 ve E2'nin ortak bölümleri.

export function Totals({ totals }: { totals: PlayerProfile['totals'] }) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <StatBox label={t('profile.totalChallenge')} value={String(totals.challenge)} />
      <StatBox label={t('profile.totalTime')} value={String(totals.time)} />
      <StatBox label={t('profile.games')} value={String(totals.games)} />
    </View>
  );
}

export function Badges({ badges }: { badges: Badge[] }) {
  const { t } = useTranslation();
  if (!badges.length) return null;
  return (
    <View style={styles.gap8}>
      <SectionHeader title={t('profile.badges')} />
      <View style={styles.row}>
        {badges.map((b) => (
          <SeasonBadge key={`${b.season}-${b.scope}-${b.rank}`} medal={b.medal} season={b.season} label={t('profile.badgeLabel', { rank: b.rank, scope: b.scope })} />
        ))}
      </View>
    </View>
  );
}

export function BestScores({ bests }: { bests: PlayerProfile['bests'] }) {
  const { t } = useTranslation();
  if (!bests.length) return null;
  return (
    <View style={styles.gap8}>
      <SectionHeader title={t('profile.bestScores')} />
      {bests.map((b) => {
        const p = findAnyPlayable(b.id);
        if (!p) return null;
        const { icon, tone } = playableIcon(p);
        return (
          <ChallengeListItem
            key={b.id}
            title={p.name}
            meta={t('profile.attempts', { count: b.attempts })}
            difficulty={t(`common.difficulty.${p.difficulty}`)}
            icon={icon}
            tone={tone}
            best={b.best}
            bestLabel={t('common.yourBest')}
            notPlayedLabel={t('common.notPlayed')}
            onPress={() => router.push({ pathname: '/challenge/[id]', params: { id: b.id } })}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  gap8: { gap: 8 },
});
