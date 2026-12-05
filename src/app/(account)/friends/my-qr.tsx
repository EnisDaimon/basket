import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { INVITE_LINK } from '@/data/mock-profile';
import { inviteUrl, myInviteCode } from '@/features/friends/social-service';
import { useMe } from '@/features/profile/use-me';
import { isSupabaseConfigured } from '@/lib/supabase';

/** E5 · QR kodum: basket.app/i/<kod> (gizli profilde de çalışır). */
export default function MyQr() {
  const { t } = useTranslation();
  const me = useMe();
  const [link, setLink] = useState(isSupabaseConfigured ? undefined : INVITE_LINK);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void myInviteCode().then((r) => r.data && setLink(inviteUrl(r.data)));
  }, []);
  return (
    <Screen
      header={<NavBar title={t('friends.myQrTitle')} backIcon="close" />}
      footer={<Button label={t('friends.shareLink')} leadingIcon="share" disabled={!link} onPress={() => link && void Share.share({ message: t('friends.inviteMessage', { link }) })} />}>
      <Card style={styles.card}>
        <View style={styles.identity}>
          <Avatar size={48} uri={me.avatarUri} />
          <View>
            <Text variant="title/m">{me.name}</Text>
            <Text variant="body/s" color="text/tertiary">{`@${me.handle}`}</Text>
          </View>
        </View>
        {/* QR her temada siyah-beyaz kalır. */}
        <View style={styles.qrBg} accessibilityLabel={link}>
          {link ? <QRCode value={link} size={220} color="#0F172A" backgroundColor="#FFFFFF" /> : <ActivityIndicator style={styles.qrLoading} />}
        </View>
        <Text variant="body/s" color="text/tertiary" style={styles.center}>
          {t('friends.myQrCaption')}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 20, padding: 24 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch' },
  qrBg: { padding: 12, backgroundColor: '#FFFFFF' },
  qrLoading: { width: 220, height: 220 },
  center: { textAlign: 'center' },
});
