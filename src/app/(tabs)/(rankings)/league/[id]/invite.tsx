import * as Clipboard from 'expo-clipboard';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { MemberRow } from '@/components/cards/list-rows';
import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { Text } from '@/components/ui/text';
import { FRIENDS, LEAGUES } from '@/data/mock-rankings';
import { useTheme } from '@/theme/theme-provider';

/** C5 · Lig daveti: QR göster, davet linki (basket.app/l/<kod>), arkadaş listesinden davet. */
export default function Invite() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const league = LEAGUES.find((l) => l.id === id);
  const [copied, setCopied] = useState(false);
  const [invited, setInvited] = useState<Record<string, boolean>>(Object.fromEntries(FRIENDS.map((f) => [f.name, f.invited])));
  if (!league) return <Redirect href="/siralama" />;
  const link = `basket.app/l/${league.inviteCode}`;

  return (
    <Screen header={<NavBar title={t('rankings.inviteTitle')} backIcon="close" />}>
      <Card kind="row" style={styles.qrCard}>
        {/* QR her temada siyah-beyaz kalır. */}
        <View style={styles.qrBg}>
          <QRCode value={`https://${link}`} size={168} color="#0F172A" backgroundColor="#FFFFFF" />
        </View>
        <Text variant="body/s" color="text/tertiary">
          {t('rankings.qrCaption')}
        </Text>
      </Card>

      <View style={styles.gap6}>
        <Text variant="label/s" color="text/secondary">
          {t('rankings.inviteLink')}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('rankings.copy')}: ${link}`}
          onPress={async () => {
            await Clipboard.setStringAsync(`https://${link}`);
            setCopied(true);
          }}
          style={[styles.link, { backgroundColor: colors['surface/raised'], borderColor: colors['border/subtle'] }]}>
          <Icon name="link" size={20} color="text/tertiary" />
          <Text variant="body/m" style={styles.flex}>
            {link}
          </Text>
          <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? 'state/success' : 'text/primary'} />
        </Pressable>
        {copied ? (
          <Text variant="body/s" color="state/success" accessibilityLiveRegion="polite">
            {t('rankings.copied')}
          </Text>
        ) : null}
      </View>

      <Button
        label={t('rankings.shareLink')}
        leadingIcon="share"
        onPress={() => void Share.share({ message: t('rankings.shareMessage', { name: league.name, link: `https://${link}` }) })}
      />

      <View style={styles.gap6}>
        <SectionHeader title={t('rankings.friends')} />
        {FRIENDS.map((f) => (
          <MemberRow
            key={f.name}
            name={f.name}
            meta={invited[f.name] ? t('rankings.invited') : f.handle}
            action={
              invited[f.name]
                ? { icon: 'check', label: t('rankings.invited'), color: 'state/success', onPress: () => {} }
                : { icon: 'add', label: t('rankings.inviteFriend', { name: f.name }), color: 'text/primary', onPress: () => setInvited((s) => ({ ...s, [f.name]: true })) }
            }
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap6: { gap: 6 },
  qrCard: { alignItems: 'center', gap: 12, paddingTop: 20, paddingBottom: 16 },
  qrBg: { backgroundColor: '#FFFFFF', padding: 8 },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderWidth: 1 },
});
