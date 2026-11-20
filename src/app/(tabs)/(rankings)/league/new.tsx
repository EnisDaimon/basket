import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';

/** C4 · Lig kur (Premium). Oluşturunca davet ekranına (C5) geçer. TODO(supabase): leagues insert. */
export default function NewLeague() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const error = submitted && !name.trim() ? t('rankings.leagueNameRequired') : undefined;

  const create = () => {
    setSubmitted(true);
    if (!name.trim()) return;
    // MOCK: yeni lig yerine örnek lig açılır.
    router.replace({ pathname: '/league/[id]/invite', params: { id: 'cumartesi-ekibi' } });
  };

  return (
    <Screen header={<NavBar title={t('rankings.newTitle')} />} footer={<Button label={t('rankings.createLeague')} onPress={create} />}>
      <Tag kind="brand" icon="crown" label={t('rankings.premium')} />
      <TextField
        label={t('rankings.leagueName')}
        value={name}
        onChangeText={setName}
        autoFocus
        maxLength={30}
        returnKeyType="done"
        onSubmitEditing={create}
        helper={t('rankings.leagueNameHelper')}
        error={error}
      />
      <Card kind="row" style={styles.info}>
        {[t('rankings.newP1'), t('rankings.newP2'), t('rankings.newP3')].map((x) => (
          <View key={x} style={styles.point}>
            <Icon name="check" size={18} color="state/success" />
            <Text variant="body/m" color="text/secondary" style={styles.flex}>
              {x}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  info: { padding: 16, gap: 10 },
  point: { flexDirection: 'row', gap: 10 },
});
