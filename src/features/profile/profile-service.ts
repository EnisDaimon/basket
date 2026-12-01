import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { cityId } from '@/features/auth/auth-service';
import { useSession } from '@/features/auth/session-store';
import { supabase } from '@/lib/supabase';

// Kendi profilin: düzenleme, şehir, fotoğraf, gizlilik, bildirim tercihleri, hesap silme (E6–E10).
// Yazılabilir sütunlar sunucuda sınırlı: display_name, avatar_path, visibility, analytics_opt_out.

export type ProfileError = 'cityLocked' | 'network';

function ctx() {
  const userId = useSession.getState().userId;
  if (!supabase || !userId) throw new Error('not_signed_in');
  return { db: supabase, userId };
}

const done = async (error: { message?: string } | null): Promise<{ error?: ProfileError }> => {
  if (error) return { error: error.message === 'city_locked' ? 'cityLocked' : 'network' };
  await useSession.getState().refresh();
  return {};
};

export async function updateProfile(fields: { displayName?: string | null; visibility?: 'public' | 'private'; analyticsOptOut?: boolean }) {
  const { db, userId } = ctx();
  const patch: { display_name?: string | null; visibility?: 'public' | 'private'; analytics_opt_out?: boolean } = {};
  if (fields.displayName !== undefined) patch.display_name = fields.displayName?.trim() || null;
  if (fields.visibility) patch.visibility = fields.visibility;
  if (fields.analyticsOptOut !== undefined) patch.analytics_opt_out = fields.analyticsOptOut;
  const { error } = await db.from('profiles').update(patch).eq('id', userId);
  return done(error);
}

/** 30 günde bir (sunucu kontrol eder). */
export async function changeCity(city: string) {
  const { db } = ctx();
  const { error } = await db.rpc('change_city', { p_city: cityId(city) });
  return done(error);
}

/** Şehir kilidi ne zaman açılır (null: açık). */
export async function cityUnlockAt(): Promise<Date | null> {
  const { db } = ctx();
  const { data } = await db.rpc('city_unlock_at');
  return data ? new Date(data) : null;
}

/** Galeriden seçilen fotoğrafı 512×512 WebP'ye çevirip yükler (docs/02 §3.4). Eski fotoğraf silinir. */
export async function uploadAvatar(localUri: string) {
  const { db, userId } = ctx();
  const rendered = await ImageManipulator.manipulate(localUri).resize({ width: 512, height: 512 }).renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.WEBP, compress: 0.8 });
  const body = await (await fetch(saved.uri)).arrayBuffer();
  // Her yüklemede yeni ad: CDN ve cihaz önbelleği eski fotoğrafı göstermez.
  const path = `${userId}/avatar-${Date.now()}.webp`;
  const up = await db.storage.from('avatars').upload(path, body, { contentType: 'image/webp', upsert: false });
  if (up.error) return { error: 'network' as const };
  const old = useSession.getState().profile?.avatarPath;
  const { error } = await db.from('profiles').update({ avatar_path: path }).eq('id', userId);
  if (!error && old && old !== path) void db.storage.from('avatars').remove([old]);
  return done(error);
}

// ---------------------------------------------------------------- bildirim tercihleri (E8)
export type NotificationPrefs = {
  duelIncoming: boolean;
  duelResult: boolean;
  friendRequest: boolean;
  leagueInvite: boolean;
  leaguePassed: boolean;
  regionalChange: boolean;
};

const COLUMNS = {
  duelIncoming: 'duel_incoming',
  duelResult: 'duel_result',
  friendRequest: 'friend_request',
  leagueInvite: 'league_invite',
  leaguePassed: 'league_passed',
  regionalChange: 'regional_change',
} as const;

export async function fetchNotificationPrefs(): Promise<NotificationPrefs | undefined> {
  const { db, userId } = ctx();
  const { data } = await db.from('notification_prefs').select('*').eq('user_id', userId).maybeSingle();
  if (!data) return undefined;
  return {
    duelIncoming: data.duel_incoming,
    duelResult: data.duel_result,
    friendRequest: data.friend_request,
    leagueInvite: data.league_invite,
    leaguePassed: data.league_passed,
    regionalChange: data.regional_change,
  };
}

export async function setNotificationPref(key: keyof NotificationPrefs, value: boolean) {
  const { db, userId } = ctx();
  const patch: Partial<Record<(typeof COLUMNS)[keyof typeof COLUMNS], boolean>> & { updated_at: string } = { updated_at: new Date().toISOString() };
  patch[COLUMNS[key]] = value;
  const { error } = await db.from('notification_prefs').update(patch).eq('user_id', userId);
  return { error: error ? ('network' as const) : undefined };
}

// ---------------------------------------------------------------- hesap silme (E10)
export async function deleteMyAccount() {
  const { db } = ctx();
  const { error } = await db.rpc('delete_my_account');
  return { error: error ? ('network' as const) : undefined };
}

/** Silme talebi olan hesapla giriş yapılınca sorar: geri al ya da çıkış yap (kök layout'ta bir kez). */
export function useAccountRestorePrompt() {
  const { t } = useTranslation();
  const deletedAt = useSession((s) => (s.status === 'signedIn' ? s.profile?.deletedAt : undefined));
  useEffect(() => {
    if (!deletedAt) return;
    Alert.alert(t('settings.restoreTitle'), t('settings.restoreBody'), [
      { text: t('settings.signOut'), style: 'cancel', onPress: () => void useSession.getState().signOut() },
      { text: t('settings.restore'), onPress: () => void restoreMyAccount() },
    ]);
  }, [deletedAt, t]);
}

export async function restoreMyAccount() {
  const { db } = ctx();
  const { error } = await db.rpc('restore_my_account');
  return done(error);
}
