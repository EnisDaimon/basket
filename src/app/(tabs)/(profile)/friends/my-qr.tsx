import { useTranslation } from 'react-i18next';
import { Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { INVITE_LINK } from '@/data/mock-profile';
import { useMe } from '@/features/profile/use-me';

/** E5 · QR kodum: basket.app/i/<kod> (gizli profilde de çalışır). */
export default function MyQr() {
  const { t } = useTranslation();
  const me = useMe();
  return (
    <Screen
      header={<NavBar title={t('friends.myQrTitle')} backIcon="close" />}
      footer={<Button label={t('friends.shareLink')} leadingIcon="share" onPress={() => void Share.share({ message: t('friends.inviteMessage', { link: INVITE_LINK }) })} />}>
      <Card style={styles.card}>
        <View style={styles.identity}>
          <Avatar size={48} />
          <View>
            <Text variant="title/m">{me.name}</Text>
            <Text variant="body/s" color="text/tertiary">{`@${me.handle}`}</Text>
          </View>
        </View>
        {/* QR her temada siyah-beyaz kalır. */}
        <View style={styles.qrBg} accessibilityLabel={INVITE_LINK}>
          <QRCode value={INVITE_LINK} size={220} color="#0F172A" backgroundColor="#FFFFFF" />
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
  center: { textAlign: 'center' },
});
