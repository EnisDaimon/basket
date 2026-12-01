import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, View } from 'react-native';

import { LeaderboardRow } from '@/components/cards/leaderboard-row';
import { MemberRow } from '@/components/cards/list-rows';
import { Icon } from '@/components/icon/icon';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { maxScore, type Playable } from '@/data/catalog';
import type { Duel } from '@/data/mock-duels';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { useDuels } from '@/features/duels/duel-store';
import { duelTime } from '@/features/duels/format';
import { useDuelTick } from '@/features/realtime/live-store';
import { openEntry } from '@/features/rankings/leaderboard';
import { mmss } from '@/features/play/format';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/theme-provider';

/** D3 · Düello detayı (aktif / sonuç) ve D4 · Gelen düello (kabul / ret). */
export default function DuelDetailRoute() {
  const { colors } = useTheme();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const loadDetail = useDuels((s) => s.loadDetail);
  // Sahte modda store'daki kayıt; gerçekte katılımcılar ve anlık en iyi skorlar her odaklanmada sunucudan.
  const mockDuel = useDuels((s) => s.duels.find((d) => d.id === id));
  const [duel, setDuel] = useState<Duel | null>();
  // Rakip skor yapınca / kabul edince / düello bitince sunucu sinyali (h_realtime).
  const tick = useDuelTick(id);
  const reload = useCallback(() => {
    let cancelled = false;
    void loadDetail(id).then((d) => {
      if (!cancelled) setDuel(d ?? null);
    });
    return () => {
      cancelled = true;
    };
    // tick: realtime sinyaliyle yeniden yükleme.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, loadDetail, tick]);
  useFocusEffect(reload);

  const current = isSupabaseConfigured ? duel : (mockDuel ?? null);
  if (current === undefined) {
    return (
      <View style={[styles.flex, styles.center, { backgroundColor: colors['surface/base'] }]}>
        <ActivityIndicator color={colors['brand/primary']} />
      </View>
    );
  }
  const p = current && findAnyPlayable(current.playableId);
  if (!current || !p) return <Redirect href="/duellolar" />;
  return current.state === 'incoming' ? <Incoming duel={current} p={p} onChange={reload} /> : <Detail duel={current} p={p} />;
}

function Detail({ duel, p }: { duel: Duel; p: Playable }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const create = useDuels((s) => s.create);
  const finished = duel.state === 'finished';
  const me = duel.participants.find((x) => x.me);
  const ranked = [...duel.participants].sort((a, b) => (b.best ? parseInt(b.best, 10) : -1) - (a.best ? parseInt(a.best, 10) : -1));

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar title={t('duels.detailTitle')} action={{ icon: 'share', label: t('common.share'), onPress: () => void Share.share({ message: `${p.name} · Basket` }) }} />
      <ScrollView contentContainerStyle={styles.content}>
        {finished ? (
          <View style={[styles.winner, { backgroundColor: '#111118' }]}>
            <View style={[styles.crown, { backgroundColor: colors['rank/gold'] }]}>
              <Icon name="crown" size={26} color="text/on-accent" />
            </View>
            <View style={styles.flex}>
              <Text variant="label/xs" style={{ color: '#94A3B8' }}>{`${t('duels.finished')} · ${p.name}`}</Text>
              <Text variant="title/l" style={{ color: '#FFFFFF' }}>
                {t('duels.winner', { name: duel.winner })}
              </Text>
              <Text variant="body/s" style={{ color: '#94A3B8' }}>
                {t('duels.winnerMeta', { score: ranked[0]?.best ?? '', count: duel.finishedDaysAgo ?? 0 })}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.gap8}>
            <View style={styles.row}>
              <Tag kind="brand" icon="sword" label={t('duels.active')} />
              <Tag icon="timer" label={duelTime(duel, t)} />
            </View>
            <Text variant="display">{p.name}</Text>
            <Text variant="body/s" color="text/tertiary">
              {t('duels.sentBy', { name: duel.from, count: duel.participants.length })}
            </Text>
          </View>
        )}
        {!finished ? (
          <View style={styles.row}>
            <StatBox label={t('duels.yourBest')} value={me?.best ?? '—'} />
            <StatBox label={t('duels.yourRank')} value={duel.myRank ? `#${duel.myRank}` : '—'} />
            <StatBox label={t('duels.yourAttempts')} value={String(me?.attempts ?? 0)} />
          </View>
        ) : null}
        <View style={styles.gap6}>
          <SectionHeader title={finished ? t('duels.result') : t('duels.liveRanking')} />
          {ranked.map((x, i) => (
            <LeaderboardRow
              key={x.handle ?? x.name}
              rank={x.best ? i + 1 : '—'}
              name={x.name}
              meta={x.best ? t('duels.attemptsMeta', { count: x.attempts }) : finished ? t('duels.didNotPlay') : t('duels.notPlayedYet')}
              score={x.best ?? '—'}
              me={x.me}
              hidden={!x.best}
              onPress={openEntry({ me: x.me, handle: x.handle })}
            />
          ))}
        </View>
        <Text variant="body/s" color="text/tertiary">
          {finished ? t('duels.historyNote') : t('duels.liveNote')}
        </Text>
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        {finished ? (
          <>
            <Button
              label={t('duels.rematch')}
              leadingIcon="refresh"
              onPress={async () => {
                // Rövanş: aynı rakiplerle yeni düello (gerçek modda kullanıcı adıyla; arkadaş olmayanlar sunucuda elenir).
                const others = duel.participants.filter((x) => !x.me);
                const r = await create(p.id, isSupabaseConfigured ? others.flatMap((x) => (x.handle ? [x.handle] : [])) : others.map((x) => x.name));
                if (r.id) router.replace({ pathname: '/duel/[id]', params: { id: r.id } });
                else Alert.alert(t('duels.sendFailed'));
              }}
            />
            <Text variant="body/s" color="text/tertiary" style={styles.centerText}>
              {t('duels.rematchHint')}
            </Text>
          </>
        ) : (
          <Button label={t('duels.play')} leadingIcon="play-fill" onPress={() => router.push({ pathname: '/play/permission', params: { id: p.id } })} />
        )}
      </View>
    </View>
  );
}

function Incoming({ duel, p, onChange }: { duel: Duel; p: Playable; onChange: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { accept, decline } = useDuels();
  const statusText = (s: string) => (s === 'sender' ? t('duels.accepted') : s === 'accepted' ? t('duels.accepted') : t('duels.waiting'));
  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <NavBar backIcon="close" bare />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.gap8}>
          <View style={styles.row}>
            <Icon name="sword" size={16} color="state/success" />
            <Text variant="label/s" color="state/success">
              {t('duels.inviteEyebrow')}
            </Text>
          </View>
          <Text variant="display">{p.name}</Text>
          <Text variant="body/m" color="text/secondary">
            {t('duels.inviteBody', { name: duel.from, count: duel.participants.length })}
          </Text>
        </View>
        <View style={styles.row}>
          <StatBox label={t('duels.remaining')} value={t('duels.days', { count: duel.daysLeft ?? 0 })} />
          {p.type === 'CHALLENGE' ? <StatBox label={t('duels.maxScore')} value={String(maxScore(p))} /> : <StatBox label={t('duels.duration')} value={mmss(p.durationSec)} />}
          <StatBox label={t('duels.difficulty')} value={t(`common.difficulty.${p.difficulty}`)} />
        </View>
        <View style={styles.gap6}>
          <SectionHeader title={t('duels.participantsTitle')} />
          {duel.participants.map((x) => (
            <MemberRow key={x.handle ?? x.name} me={x.me} name={x.name} meta={statusText(x.status)} metaColor={x.me ? 'brand/primary' : undefined} role={x.status === 'sender' ? t('duels.sender') : undefined} />
          ))}
        </View>
        <Text variant="body/s" color="text/tertiary">
          {t('duels.acceptNote')}
        </Text>
      </ScrollView>
      <View style={[styles.actions, styles.rowActions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button
          kind="outline"
          label={t('duels.decline')}
          fill
          onPress={async () => {
            await decline(duel.id);
            router.back();
          }}
        />
        <Button
          kind="secondary"
          label={t('duels.accept')}
          fill
          onPress={async () => {
            const err = await accept(duel.id);
            if (err) Alert.alert(t('duels.loadFailed'));
            onChange();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 16, paddingBottom: 24 },
  gap6: { gap: 6 },
  gap8: { gap: 8 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  winner: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  crown: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  actions: { paddingHorizontal: 16, paddingVertical: 12, gap: 6, borderTopWidth: 1 },
  rowActions: { flexDirection: 'row', gap: 12 },
  centerText: { textAlign: 'center' },
});
