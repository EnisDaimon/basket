import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DuelCard } from '@/components/cards/duel-card';
import { TopBar } from '@/components/navigation/top-bar';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { SegmentControl } from '@/components/ui/segment-control';
import { findAnyPlayable } from '@/features/custom/custom-store';
import { useDuels, useDuelsRefresh } from '@/features/duels/duel-store';
import { duelTime, playableIcon } from '@/features/duels/format';
import { requirePremium } from '@/features/premium/premium-store';
import { useDemoEmpty } from '@/features/system/system-store';
import { useTheme } from '@/theme/theme-provider';

type Tab = 'incoming' | 'active' | 'finished';

/** ?tab=incoming|active|finished (derin bağlantı / bildirim). */
export default function DuelsRoute() {
  const { tab } = useLocalSearchParams<{ tab?: Tab }>();
  return <Duels key={tab ?? 'default'} initialTab={tab} />;
}

/** D1 · Düellolar sekmesi: Gelen / Aktif / Biten. */
function Duels({ initialTab }: { initialTab?: Tab }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { duels, accept, decline } = useDuels();
  useDuelsRefresh();
  const empty = useDemoEmpty();
  const visible = empty ? [] : duels;
  const counts = { incoming: visible.filter((d) => d.state === 'incoming').length, active: visible.filter((d) => d.state === 'active').length };
  const [tab, setTab] = useState<Tab>(initialTab ?? (counts.incoming ? 'incoming' : 'active'));
  const list = visible.filter((d) => d.state === tab);
  const open = (id: string) => router.push({ pathname: '/duel/[id]', params: { id } });

  return (
    <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
      <TopBar title={t('duels.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <SegmentControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'incoming', label: t('duels.tabIncoming', { count: counts.incoming }) },
            { value: 'active', label: t('duels.tabActive', { count: counts.active }) },
            { value: 'finished', label: t('duels.tabFinished') },
          ]}
        />
        {!list.length ? (
          <EmptyState
            icon="sword"
            title={t(tab === 'incoming' ? 'system.emptyIncomingTitle' : tab === 'active' ? 'system.emptyDuelsTitle' : 'system.emptyFinishedTitle')}
            body={t(tab === 'incoming' ? 'system.emptyIncomingBody' : tab === 'active' ? 'system.emptyDuelsBody' : 'system.emptyFinishedBody')}
          />
        ) : null}
        {list.map((d) => {
          const p = findAnyPlayable(d.playableId);
          if (!p) return null;
          const { icon, tone } = playableIcon(p);
          const count = d.participantCount ?? d.participants.length;
          const meta = d.state === 'active' && d.myBest ? `${t('duels.participants', { count })} · ${t('duels.yourBest')} ${d.myBest}` : t('duels.participants', { count });
          return (
            <DuelCard
              key={d.id}
              kind={d.state}
              eyebrow={d.state === 'incoming' ? t('duels.challenged', { name: d.from }) : d.state === 'active' ? t('duels.active') : (d.won ?? d.myRank === 1) ? t('duels.won') : t('duels.finished')}
              time={duelTime(d, t)}
              title={p.name}
              meta={meta}
              icon={icon}
              tone={tone}
              rightLabel={d.state === 'finished' ? t('duels.result') : t('duels.yourRank')}
              rightValue={d.state === 'incoming' ? undefined : d.myRank == null ? '—' : d.state === 'finished' ? `${d.myRank}.` : `#${d.myRank}`}
              onPress={() => open(d.id)}
              acceptLabel={t('duels.accept')}
              declineLabel={t('duels.decline')}
              onAccept={async () => {
                await accept(d.id);
                open(d.id);
              }}
              onDecline={() => void decline(d.id)}
            />
          );
        })}
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: colors['surface/raised'], borderTopColor: colors['border/subtle'] }]}>
        <Button label={t('duels.send')} leadingIcon="sword" onPress={() => router.push('/duel/send')} />
        <View style={styles.links}>
          <Button kind="text" label={t('duels.createCustom')} onPress={() => requirePremium('custom', '/custom/new')} />
          <Button kind="text" label={t('duels.myCustom')} onPress={() => router.push('/custom')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 10, paddingBottom: 24 },
  actions: { paddingHorizontal: 16, paddingTop: 12, gap: 4, borderTopWidth: 1 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
});
