import DateTimePicker from '@react-native-community/datetimepicker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { ageOn, MIN_AGE } from '@/features/auth/schemas';
import { isAgeBlocked, useSession } from '@/features/auth/session-store';
import { CityPicker } from '@/features/profile/city-picker';
import { uploadAvatar } from '@/features/profile/profile-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useUsernameCheck } from '@/features/profile/use-username-check';
import { useTheme } from '@/theme/theme-provider';

const fmt = (d: Date) => d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** A8 · Profil oluşturma: kullanıcı adı, doğum tarihi, şehir, fotoğraf (isteğe bağlı). */
export default function ProfileSetup() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { completeProfile, blockForAge, ageBlockedUntil, status } = useSession();

  const [username, setUsername] = useState('');
  const [birth, setBirth] = useState<Date | null>(null);
  const [city, setCity] = useState<string>();
  const [photo, setPhoto] = useState<string>();
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const check = useUsernameCheck(username);

  if (isAgeBlocked(ageBlockedUntil)) return <Redirect href="/age-gate" />;
  if (status !== 'needsProfile') return <Redirect href="/sign-in" />;

  const pickPhoto = async () => {
    // Sistem seçicisi: galeriye tam erişim istenmez (docs/08 §7, İzinler).
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!res.canceled) setPhoto(res.assets[0]?.uri);
  };

  const usernameHelper =
    check.kind === 'checking'
      ? { text: t('profileSetup.usernameChecking'), color: 'text/tertiary' as const }
      : check.kind === 'available'
        ? { text: t('profileSetup.usernameAvailable'), color: 'state/success' as const }
        : { text: t('profileSetup.usernameRules'), color: 'text/tertiary' as const };
  const usernameError =
    check.kind === 'taken'
      ? t('profileSetup.usernameTaken')
      : (check.kind === 'invalid' || (submitted && !username)) ? (username ? t('profileSetup.usernameRules') : t('profileSetup.required')) : undefined;

  const canSubmit = check.kind === 'available' && birth && city;

  const onSubmit = async () => {
    setSubmitted(true);
    setSaveError(undefined);
    if (!canSubmit || !birth || !city) return;
    if (ageOn(birth) < MIN_AGE) {
      await blockForAge();
      router.replace('/age-gate');
      return;
    }
    setSaving(true);
    const res = await completeProfile({ username, birthDate: iso(birth), city, photoUri: photo });
    setSaving(false);
    if (res.error === 'underAge') {
      await blockForAge();
      router.replace('/age-gate');
    } else if (res.error) {
      setSaveError(t(res.error === 'usernameTaken' ? 'profileSetup.usernameTaken' : res.error === 'server' ? 'auth.serverError' : 'auth.networkError'));
    } else if (photo && isSupabaseConfigured) {
      // Profil oluştu, uygulama açılıyor; fotoğraf arka planda yüklenir. Başarısız olursa Profili düzenle'den tekrar eklenir.
      void uploadAvatar(photo).catch(() => undefined);
    }
  };

  return (
    <>
      <Screen header={<NavBar title={t('profileSetup.title')} backIcon="close" onBack={() => router.replace('/sign-in')} />} footer={<Button label={t('common.continue')} disabled={saving} onPress={() => void onSubmit()} />} contentGap={18}>
        <Pressable accessibilityRole="button" accessibilityLabel={photo ? t('profileSetup.changePhoto') : t('profileSetup.addPhoto')} onPress={pickPhoto} style={styles.photoRow}>
          <View style={[styles.avatar, { backgroundColor: colors['surface/sunken'], borderColor: colors['border/subtle'] }]}>
            {photo ? <Image source={{ uri: photo }} style={styles.avatarImg} /> : <Icon name="camera" size={28} color="text/tertiary" />}
          </View>
          <View style={styles.photoText}>
            <Text variant="label/s">{photo ? t('profileSetup.changePhoto') : t('profileSetup.addPhoto')}</Text>
            <Text variant="body/s" color="text/tertiary">
              {t('profileSetup.optional')}
            </Text>
          </View>
        </Pressable>

        <View style={styles.group}>
          <TextField
            label={t('profileSetup.username')}
            leadingIcon="user"
            placeholder={t('profileSetup.usernamePlaceholder')}
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={(v) => setUsername(v.toLocaleLowerCase('tr-TR').trim())}
            trailingIcon={check.kind === 'available' ? 'check-circle' : undefined}
            trailingIconColor="state/success"
            helper={usernameHelper.text}
            helperColor={usernameHelper.color}
            error={usernameError}
          />
          {check.kind === 'taken' ? (
            <View style={styles.suggestions}>
              {check.suggestions.map((s) => (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  onPress={() => setUsername(s)}
                  style={[styles.suggestion, { backgroundColor: colors['surface/raised'], borderColor: colors['border/subtle'] }]}>
                  <Text variant="body/s">{s}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        <TextField
          label={t('profileSetup.birthDate')}
          leadingIcon="calendar"
          trailingIcon="chevron-down"
          placeholder={t('profileSetup.birthDatePlaceholder')}
          value={birth ? fmt(birth) : ''}
          onPress={() => setDatePickerOpen((o) => !o)}
          helper={t('profileSetup.birthDateHelper')}
          error={submitted && !birth ? t('profileSetup.required') : undefined}
        />
        {datePickerOpen ? (
          <View>
            <DateTimePicker
              value={birth ?? new Date(2008, 0, 1)}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              locale="tr-TR"
              maximumDate={new Date()}
              onValueChange={(_e, d) => {
                setBirth(d);
                if (Platform.OS !== 'ios') setDatePickerOpen(false);
              }}
              onDismiss={() => setDatePickerOpen(false)}
            />
            {Platform.OS === 'ios' ? (
              <Button kind="text" label={t('profileSetup.done')} style={{ alignSelf: 'flex-end' }} onPress={() => setDatePickerOpen(false)} />
            ) : null}
          </View>
        ) : null}

        <TextField
          label={t('profileSetup.city')}
          leadingIcon="map-pin"
          trailingIcon="chevron-down"
          placeholder={t('profileSetup.cityPlaceholder')}
          value={city ?? ''}
          onPress={() => setCityOpen(true)}
          helper={t('profileSetup.cityHelper')}
          error={submitted && !city ? t('profileSetup.required') : undefined}
        />
        {saveError ? (
          <Text variant="body/s" color="game/invalid" accessibilityLiveRegion="polite">
            {saveError}
          </Text>
        ) : null}
      </Screen>
      <CityPicker
        visible={cityOpen}
        value={city}
        onClose={() => setCityOpen(false)}
        onSelect={(c) => {
          setCity(c);
          setCityOpen(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 16, alignSelf: 'flex-start' },
  avatar: { width: 80, height: 80, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 4 },
  avatarImg: { width: 80, height: 80 },
  photoText: { gap: 2 },
  group: { gap: 8 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestion: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, minHeight: 36, justifyContent: 'center' },
});
