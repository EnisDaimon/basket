import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';

import { useSession } from '@/features/auth/session-store';
import { usePremium } from '@/features/premium/premium-store';
import { deleteMyAccount } from '@/features/profile/profile-service';
import { useMe } from '@/features/profile/use-me';
import { isSupabaseConfigured } from '@/lib/supabase';

/** E10 · Hesabı sil: sonuçlar, abonelik hatırlatması, kullanıcı adıyla onay. */
export default function DeleteAccount() {
  const { t } = useTranslation();
  const me = useMe();
  const signOut = useSession((s) => s.signOut);
  const isPremium = usePremium((s) => s.isPremium);
  const [confirm, setConfirm] = useState('');
  const typed = confirm.trim().replace(/^@/, '').toLocaleLowerCase('tr-TR');
  const ok = typed === me.handle;
  const [busy, setBusy] = useState(false);

  // Hesap hemen devre dışı kalır; 30 gün içinde tekrar giriş yapılırsa geri alınabilir (docs/08 §8).
  const remove = async () => {
    if (isSupabaseConfigured) {
      setBusy(true);
      const r = await deleteMyAccount();
      setBusy(false);
      if (r.error) return Alert.alert(t('profile.actionFailed'));
    }
    await signOut();
  };

  return (
    <Screen
      header={<NavBar title={t('settings.deleteTitle')} backIcon="close" />}
      contentGap={20}
      footer={
        <>
          <Button label={t('settings.deleteConfirm')} leadingIcon="delete" disabled={!ok || busy} onPress={() => void remove()} />
          <Button kind="text" label={t('settings.cancel')} onPress={() => router.back()} style={styles.self} />
        </>
      }>
      <View style={styles.hero}>
        <HeroIcon icon="delete" tone="error" />
        <Text variant="title/l" style={styles.center}>
          {t('settings.deleteHeading')}
        </Text>
      </View>
      <View style={styles.gap12}>
        {['del1', 'del2', 'del3', 'del4'].map((k) => (
          <View key={k} style={styles.point}>
            <Icon name="minus" size={18} color="text/tertiary" />
            <Text variant="body/m" color="text/secondary" style={styles.flex}>
              {t(`settings.${k}`)}
            </Text>
          </View>
        ))}
      </View>
      {isPremium ? (
        <Card kind="row" style={styles.warn}>
          <Icon name="warning" size={22} color="game/invalid" />
          <View style={styles.flex}>
            <Text variant="body/l">{t('settings.subReminderTitle')}</Text>
            <Text variant="body/s" color="text/secondary">
              {t('settings.subReminderBody')}
            </Text>
          </View>
        </Card>
      ) : null}
      <TextField
        label={t('settings.confirmLabel')}
        placeholder={me.handle}
        value={confirm}
        onChangeText={setConfirm}
        autoCapitalize="none"
        autoCorrect={false}
        error={typed && !ok && typed.length >= me.handle.length ? t('settings.confirmMismatch') : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap12: { gap: 12 },
  self: { alignSelf: 'center' },
  hero: { alignItems: 'center', gap: 16 },
  center: { textAlign: 'center' },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  warn: { flexDirection: 'row', gap: 12, padding: 16, alignItems: 'flex-start' },
});
