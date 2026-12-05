import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { CITY_CHANGED_AT } from '@/data/mock-profile';
import { useSession } from '@/features/auth/session-store';
import { CityPicker } from '@/features/profile/city-picker';
import { changeCity, cityUnlockAt, updateProfile, uploadAvatar } from '@/features/profile/profile-service';
import { useMe } from '@/features/profile/use-me';
import { isSupabaseConfigured } from '@/lib/supabase';

const CITY_LOCK_DAYS = 30;

/** E7 · Profili düzenle: fotoğraf, görünen ad, şehir (30 günde bir, sunucu kontrol eder). Kullanıcı adı değişmez. */
export default function EditProfile() {
  const { t } = useTranslation();
  const me = useMe();
  const live = isSupabaseConfigured;
  const profile = useSession((s) => s.profile);
  const [name, setName] = useState(live ? (profile?.displayName ?? '') : me.name);
  const [city, setCity] = useState(me.city);
  const [photo, setPhoto] = useState<string>();
  const [picker, setPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  // Sahte modda Figma örneği; gerçekte sunucudan (null: şehir değiştirilebilir).
  const [unlockAt, setUnlockAt] = useState<Date | null | undefined>(() => {
    if (live) return undefined;
    return new Date(CITY_CHANGED_AT.getTime() + CITY_LOCK_DAYS * 86400000);
  });

  useEffect(() => {
    if (!live) return;
    void cityUnlockAt().then(setUnlockAt);
  }, [live]);

  // eslint-disable-next-line react-hooks/purity -- kilit gösterimi; asıl kontrol sunucuda.
  const locked = unlockAt != null && unlockAt.getTime() > Date.now();
  const unlockLabel = unlockAt?.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) ?? '';

  const pick = async () => {
    // Sistem seçicisi: galeriye tam erişim istenmez (docs/08 §7).
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.9 });
    if (!r.canceled) setPhoto(r.assets[0]?.uri);
  };

  const save = async () => {
    if (!live) return router.back();
    setSaving(true);
    setError(undefined);
    const steps: (() => Promise<{ error?: string }>)[] = [];
    if (name.trim() !== (profile?.displayName ?? '')) steps.push(() => updateProfile({ displayName: name }));
    if (city !== me.city) steps.push(() => changeCity(city));
    if (photo) steps.push(() => uploadAvatar(photo));
    for (const step of steps) {
      const r = await step();
      if (r.error) {
        setSaving(false);
        setError(t(r.error === 'cityLocked' ? 'settings.cityLocked' : 'profile.actionFailed', { date: unlockLabel }));
        return;
      }
    }
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      header={<NavBar title={t('settings.editTitle')} />}
      contentGap={20}
      footer={<Button label={t('settings.save')} disabled={saving} onPress={() => void save()} />}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('settings.changePhoto')} onPress={() => void pick()} style={styles.photo}>
        {photo ? <Image source={{ uri: photo }} style={styles.img} /> : <Avatar size={96} uri={me.avatarUri} />}
        <Text variant="label/s" color="brand/primary">
          {t('settings.changePhoto')}
        </Text>
      </Pressable>
      <TextField label={t('settings.displayName')} value={name} onChangeText={setName} maxLength={32} placeholder={me.handle} />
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
      {error ? (
        <Text variant="body/s" color="game/invalid" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
      <CityPicker
        visible={picker}
        value={city}
        onSelect={(c) => {
          setCity(c);
          setPicker(false);
        }}
        onClose={() => setPicker(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { alignItems: 'center', gap: 10 },
  img: { width: 96, height: 96, borderRadius: 4 },
});
