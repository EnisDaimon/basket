import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { lightForScheme } from '@/components/cards/court-art';
import { DuelBanner, HeroChallengeCard, ModeCard, PromoBanner, UserGreetingCard } from '@/components/cards/home-cards';
import { SessionRow } from '@/components/cards/session-row';
import { Icon } from '@/components/icon/icon';
import { TopBar } from '@/components/navigation/top-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { CHALLENGES, findPlayable, TIME_ATTACKS } from '@/data/catalog';
import { FEATURED_ID, MOCK_PLAYER } from '@/data/mock-player';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { useDuels } from '@/features/duels/duel-store';
import { useBestLabel, useRecent } from '@/features/game/player-data';
import { seasonInfo, useMyCityRank } from '@/features/rankings/rankings-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { startGame } from '@/features/play/start';
import { useMe } from '@/features/profile/use-me';
import { useSystem } from '@/features/system/system-store';
import { useTheme } from '@/theme/theme-provider';

/** B1 · Oyna sekmesi: mod seçimi, öne çıkan challenge, son oynananlar. */
export default function PlayHome() {
  const { t } = useTranslation();
  const { colors, scheme } = useTheme();
  const promoLight = lightForScheme(scheme);
  const me = useMe();
  const bestOf = useBestLabel();
  const recent = useRecent(3);
  const cityRank = useMyCityRank(isSupabaseConfigured);
  const season = isSupabaseConfigured ? { name: `${seasonInfo().month} sezonu`, daysLeft: seasonInfo().daysLeft } : { name: MOCK_PLAYER.season, daysLeft: MOCK_PLAYER.daysLeft };
  const rankLabel = isSupabaseConfigured ? (cityRank != null ? ` · #${cityRank}` : '') : ` · #${MOCK_PLAYER.cityRank}`;
  const featured = findPlayable(FEATURED_ID)!;
  const online = useSystem((s) => s.online);
  // Yanıt bekleyen ilk düello (sahte modda Figma örneği "Mert").
  const invite = useDuels((s) => s.duels.find((d) => d.state === 'incoming'));
  const inviteChallenge = invite && findAnyPlayable(invite.playableId);
  const openDetail = (id: string) => router.push({ pathname: '/challenge/[id]', params: { id } });

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <TopBar
        title={t('tabs.play')}
        right={
          <>
            <View style={styles.iconBtn}>
              <Icon name="globe" size={22} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('tabs.profile')}
              onPress={() => router.navigate('/profil')}
              style={[styles.avatar, { backgroundColor: colors['surface/inverse'] }]}>
              <Icon name="user-fill" size={22} color="text/inverse" />
            </Pressable>
          </>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <UserGreetingCard
          greeting={t('home.greeting', { name: me.firstName })}
          city={`${me.city}${rankLabel}`}
          daysLeft={t('home.daysLeft', { count: season.daysLeft })}
          season={season.name}
          league={MOCK_PLAYER.league}
          level={MOCK_PLAYER.level}
        />
        <HeroChallengeCard
          seasonLabel={t('home.seasonChallenge')}
          difficulty={t(`common.difficulty.${featured.difficulty}`)}
          title={featured.name}
          description={featured.description}
          stats={[
            [t('home.bestScore'), bestOf(featured) ?? '—'],
            [t('home.timeLeft'), t('home.days', { count: season.daysLeft })],
          ]}
          playLabel={online ? t('home.play') : t('system.playTraining')}
          onPress={() => openDetail(featured.id)}
          onPlay={() => startGame(featured.id)}
        />
        <View style={styles.modes}>
          <ModeCard
            title={t('home.modeChallenge')}
            subtitle={t('home.modeChallengeSub', { count: CHALLENGES.length })}
            cta={t('home.enter')}
            icon="target"
            cornerIcon="flag"
            accent="lime"
            onPress={() => router.push('/catalog')}
          />
          <ModeCard
            title={t('home.modeTime')}
            subtitle={t('home.modeTimeSub', { count: TIME_ATTACKS.length })}
            cta={t('home.start')}
            icon="timer"
            cornerIcon="timer"
            accent="brand"
            onPress={() => router.push('/time-attack')}
          />
        </View>
        {invite && inviteChallenge ? (
          <DuelBanner
            eyebrow={t('home.duelEyebrow')}
            title={t('home.duelTitle', { name: invite.from.split(' ')[0] })}
            meta={`${inviteChallenge.name} · ${t('home.daysLeft', { count: invite.daysLeft ?? 0 })}`}
            accept={t('home.accept')}
            onAccept={() => router.push({ pathname: '/duel/[id]', params: { id: invite.id } })}
            onPress={() => router.push({ pathname: '/duel/[id]', params: { id: invite.id } })}
          />
        ) : null}
        <PromoBanner
          light={promoLight}
          eyebrow={t(promoLight === 'night' ? 'home.promoNightEyebrow' : 'home.promoDayEyebrow')}
          title={t(promoLight === 'night' ? 'home.promoNightTitle' : 'home.promoDayTitle')}
          onPress={() => router.push({ pathname: '/court-guide', params: { light: promoLight } })}
        />
        {recent.length ? (
          <View style={styles.recent}>
            <SectionHeader title={t('home.recent')} actionLabel={t('common.all')} onAction={() => router.navigate('/history')} />
            {recent.map((r) => (
              <SessionRow
                key={r.key}
                title={r.title}
                meta={r.meta}
                score={r.score}
                label={r.label}
                success={r.success}
                icon={r.icon}
                tone={r.tone}
                onPress={() => openDetail(r.playableId)}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 24, paddingBottom: 32 },
  modes: { flexDirection: 'row', gap: 16 },
  recent: { gap: 8 },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
});
