import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { create } from 'zustand';

import { useSession } from '@/features/auth/session-store';
import { fetchNotificationPrefs, setNotificationPref, updateProfile, type NotificationPrefs } from '@/features/profile/profile-service';
import { isSupabaseConfigured } from '@/lib/supabase';

// Ayarlar. Gerçek modda profiles.visibility / analytics_opt_out ve notification_prefs'ten; değişiklik anında
// ekrana yansır (iyimser), sunucu reddederse eski değere döner.

export type NotificationKey = keyof NotificationPrefs;

type State = {
  notifications: NotificationPrefs;
  privateProfile: boolean;
  analytics: boolean;
  load: () => Promise<void>;
  setNotification: (k: NotificationKey, v: boolean) => void;
  setPrivate: (v: boolean) => void;
  setAnalytics: (v: boolean) => void;
};

export const useSettings = create<State>((set, get) => ({
  notifications: { duelIncoming: true, duelResult: true, friendRequest: true, leagueInvite: true, leaguePassed: true, regionalChange: false },
  privateProfile: false,
  // Analitik varsayılan açık (docs/README karar listesi; docs/08 §4.3 risk notu).
  analytics: true,

  load: async () => {
    if (!isSupabaseConfigured) return;
    const profile = useSession.getState().profile;
    if (profile) set({ privateProfile: profile.visibility === 'private', analytics: !profile.analyticsOptOut });
    const prefs = await fetchNotificationPrefs();
    if (prefs) set({ notifications: prefs });
  },

  setNotification: (k, v) => {
    const prev = get().notifications;
    set({ notifications: { ...prev, [k]: v } });
    if (!isSupabaseConfigured) return;
    void setNotificationPref(k, v).then((r) => r.error && set({ notifications: prev }));
  },
  setPrivate: (privateProfile) => {
    const prev = get().privateProfile;
    set({ privateProfile });
    if (!isSupabaseConfigured) return;
    void updateProfile({ visibility: privateProfile ? 'private' : 'public' }).then((r) => r.error && set({ privateProfile: prev }));
  },
  setAnalytics: (analytics) => {
    const prev = get().analytics;
    set({ analytics });
    if (!isSupabaseConfigured) return;
    void updateProfile({ analyticsOptOut: !analytics }).then((r) => r.error && set({ analytics: prev }));
  },
}));

/** Ayar ekranları odaklanınca sunucudaki güncel değerleri okur. */
export function useSettingsLoad() {
  useFocusEffect(
    useCallback(() => {
      void useSettings.getState().load();
    }, []),
  );
}
