import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Icon, type IconName } from '@/components/icon/icon';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { StatBox } from '@/components/ui/stat-box';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/theme/theme-provider';

/** Figma: Components / User Greeting Card. */
export function UserGreetingCard(p: { greeting: string; city: string; daysLeft: string; season: string; league: string; level: string }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.greet}>
      <View style={styles.greetLeft}>
        <View>
          <View style={[styles.avatar48, { backgroundColor: colors['surface/inverse'] }]}>
            <Icon name="user-fill" size={28} color="text/inverse" />
          </View>
          <View style={[styles.level, { backgroundColor: colors['brand/primary'] }]}>
            <Text variant="label/xs" color="brand/primary-on">
              {p.level}
            </Text>
          </View>
        </View>
        <View style={styles.gap4}>
          <Text variant="title/s">{p.greeting}</Text>
          <View style={styles.rowCenter}>
            <Tag label={p.city} icon="map-pin" iconColor="state/success" />
            <Text variant="body/s" color="text/tertiary">
              {p.daysLeft}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.alignEnd}>
        <Text variant="label/xs" color="text/tertiary">
          {p.season}
        </Text>
        <Text variant="title/m" color="state/success">
          {p.league}
        </Text>
      </View>
    </Card>
  );
}

/** Figma: Components / Hero Challenge Card. */
export function HeroChallengeCard(p: {
  seasonLabel: string;
  difficulty: string;
  title: string;
  description: string;
  stats: [string, string][];
  playLabel: string;
  onPlay: () => void;
  onPress?: () => void;
}) {
  // Şerit genişliği ölçülür: yüzde boyutlu SVG cihazda varsayılan boyuta düşebiliyor (bkz. PromoBanner).
  const [barWidth, setBarWidth] = useState(0);
  return (
    <Card onPress={p.onPress} accessibilityLabel={`${p.seasonLabel}: ${p.title}`} style={styles.hero}>
      <View style={styles.heroBar} onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}>
        {barWidth > 0 ? (
          <Svg width={barWidth} height={6}>
            <Defs>
              <LinearGradient id="g" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FF5A1F" />
                <Stop offset="1" stopColor="#84CC16" />
              </LinearGradient>
            </Defs>
            <Rect width={barWidth} height={6} fill="url(#g)" />
          </Svg>
        ) : null}
      </View>
      <View style={styles.spaceBetween}>
        <Tag kind="brand" label={p.seasonLabel} icon="flame" />
        <Tag label={p.difficulty} />
      </View>
      <View style={styles.gap4}>
        <Text variant="display">{p.title}</Text>
        <Text variant="body/m" color="text/tertiary">
          {p.description}
        </Text>
      </View>
      <View style={styles.statsRow}>
        {p.stats.map(([l, v]) => (
          <StatBox key={l} label={l} value={v} />
        ))}
      </View>
      <Button label={p.playLabel} leadingIcon="video" trailingIcon="duel-fill" onPress={p.onPlay} />
    </Card>
  );
}

/** Figma: Components / Mode Card. accent: lime (Challenge) ya da brand (Zamana karşı). */
export function ModeCard(p: { title: string; subtitle: string; cta: string; icon: IconName; cornerIcon: IconName; accent: 'lime' | 'brand'; onPress: () => void }) {
  const lime = p.accent === 'lime';
  return (
    <Card onPress={p.onPress} accessibilityLabel={`${p.title}, ${p.subtitle}`} style={styles.mode}>
      <View style={[styles.corner, { backgroundColor: lime ? 'rgba(132,204,22,0.15)' : 'rgba(255,90,31,0.15)' }]}>
        <Icon name={p.cornerIcon} size={16} color={lime ? 'state/success' : 'brand/primary'} />
      </View>
      <View style={styles.gap2}>
        <IconTile icon={p.icon} tone={lime ? 'lime' : 'brand'} />
        <View style={{ height: 6 }} />
        <Text variant="title/m">{p.title}</Text>
        <Text variant="body/m" color="text/tertiary">
          {p.subtitle}
        </Text>
      </View>
      <View style={styles.rowCenter}>
        <Text variant="label/s" color={lime ? 'state/success' : 'brand/primary'}>
          {p.cta}
        </Text>
        <Icon name="arrow-right" size={14} color={lime ? 'state/success' : 'brand/primary'} />
      </View>
    </Card>
  );
}

/** Figma: Components / Duel Banner. */
export function DuelBanner(p: { eyebrow: string; title: string; meta: string; accept: string; onAccept: () => void; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Card onPress={p.onPress} accessibilityLabel={`${p.eyebrow}: ${p.title}`} style={styles.duel}>
      <View style={[styles.duelBar, { backgroundColor: colors['brand/secondary'] }]} />
      <View style={styles.duelLeft}>
        <View style={[styles.avatar44, { backgroundColor: colors['surface/inverse'] }]}>
          <Icon name="user-fill" size={24} color="text/inverse" />
        </View>
        <View style={styles.flex}>
          <View style={styles.rowCenter}>
            <Icon name="sword" size={14} color="state/success" />
            <Text variant="label/s" color="state/success">
              {p.eyebrow}
            </Text>
          </View>
          <Text variant="title/s" numberOfLines={1}>
            {p.title}
          </Text>
          <Text variant="body/s" color="text/tertiary">
            {p.meta}
          </Text>
        </View>
      </View>
      <Button kind="secondary" label={p.accept} onPress={p.onAccept} style={styles.duelBtn} />
    </Card>
  );
}

/** Figma: Components / Promo Banner. Temadan bağımsız koyu (fotoğraf bandı). */
export function PromoBanner(p: { eyebrow: string; title: string; onPress?: () => void }) {
  // SVG'ye yüzde boyut verilince cihazda varsayılan boyuta düşüp kartı yarım kaplıyordu: kartın ölçülen boyutu verilir.
  // Ölçüm gelene kadar arkadaki düz koyu zemin görünür (beyaz yazı hiçbir an açık zemine düşmez).
  const [size, setSize] = useState<{ w: number; h: number }>();
  return (
    <Card
      onPress={p.onPress}
      accessibilityLabel={`${p.eyebrow}: ${p.title}`}
      style={styles.promo}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <View style={[StyleSheet.absoluteFill, styles.promoBase]} />
      {size ? (
        <Svg style={StyleSheet.absoluteFill} width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id="pg" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor="#121217" stopOpacity={0.95} />
              <Stop offset="1" stopColor="#334059" stopOpacity={0.6} />
            </LinearGradient>
          </Defs>
          <Rect width={size.w} height={size.h} fill="url(#pg)" />
        </Svg>
      ) : null}
      <View style={styles.flex}>
        <Text variant="label/s" style={{ color: '#C6FF3D' }}>
          {p.eyebrow}
        </Text>
        <Text variant="title/m" style={{ color: '#FFFFFF' }}>
          {p.title}
        </Text>
      </View>
      <Icon name="sun" size={24} rawColor="#FFFFFF" />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap2: { gap: 2 },
  gap4: { gap: 4 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  alignEnd: { alignItems: 'flex-end' },
  spaceBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greet: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  greetLeft: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
  avatar48: { width: 48, height: 48, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  avatar44: { width: 44, height: 44, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  level: { position: 'absolute', right: -6, bottom: -6, paddingHorizontal: 4, paddingVertical: 1 },
  hero: { padding: 16, paddingTop: 22, gap: 12, overflow: 'hidden' },
  heroBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  statsRow: { flexDirection: 'row', gap: 12 },
  mode: { flex: 1, padding: 16, gap: 16, overflow: 'hidden' },
  corner: { position: 'absolute', top: 1, right: 1, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  duel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingLeft: 20, paddingRight: 16, gap: 12, overflow: 'hidden' },
  duelBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
  duelLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  duelBtn: { minHeight: 44, paddingHorizontal: 16 },
  promoBase: { backgroundColor: '#111118' },
  promo: { height: 112, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', padding: 16, overflow: 'hidden', borderWidth: 0 },
});
