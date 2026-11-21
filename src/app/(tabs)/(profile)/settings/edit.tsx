import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { CITY_CHANGED_AT } from '@/data/mock-profile';
import { CityPicker } from '@/features/profile/city-picker';
import { useMe } from '@/features/profile/use-me';

const CITY_LOCK_DAYS = 30;

/** E7 · Profili düzenle: fotoğraf, görünen ad, şehir (30 günde bir). Kullanıcı adı değişmez. */
export default function EditProfile() {
  const { t } = useTranslation();
  const me = useMe();
  const [name, setName] = useState(me.name);
  const [city, setCity] = useState(me.city);
  const [photo, setPhoto] = useState<string>();
  const [picker, setPicker] = useState(false);

  const unlockAt = new Date(CITY_CHANGED_AT.getTime() + CITY_LOCK_DAYS * 86400000);
  // eslint-disable-next-line react-hooks/purity -- MOCK; gerçek kontrol sunucuda.
  const locked = unlockAt.getTime() > Date.now();
  const unlockLabel = unlockAt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };

  return (
    <Screen
      header={<NavBar title={t('settings.editTitle')} />}
      contentGap={20}
      // TODO(supabase): profiles update.
      footer={<Button label={t('settings.save')} disabled={!name.trim()} onPress={() => router.back()} />}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('settings.changePhoto')} onPress={() => void pick()} style={styles.photo}>
        {photo ? <Image source={{ uri: photo }} style={styles.img} /> : <Avatar size={96} />}
        <Text variant="label/s" color="brand/primary">
          {t('settings.changePhoto')}
        </Text>
      </Pressable>
      <TextField label={t('settings.displayName')} value={name} onChangeText={setName} maxLength={32} />
      <TextField label={t('profileSetup.username')} value={`@${me.handle}`} disabled leadingIcon="lock" />
      <View>
        <TextField
          label={t('settings.city')}
          value={city}
          leadingIcon="map-pin"
          trailingIcon={locked ? 'lock' : 'chevron-down'}
          disabled={locked}
          onPress={locked ? undefined : () => setPicker(true)}
          helper={locked ? t('settings.cityLocked', { date: unlockLabel }) : t('settings.cityNote')}
        />
      </View>
      <CityPicker visible={picker} value={city} onSelect={(c) => { setCity(c); setPicker(false); }} onClose={() => setPicker(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { alignItems: 'center', gap: 10 },
  img: { width: 96, height: 96, borderRadius: 4 },
});
