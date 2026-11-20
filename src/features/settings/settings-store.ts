import { create } from 'zustand';

// MOCK ayarlar. TODO(supabase): notification_prefs, profiles.visibility, analytics_opt_out; cihazda kalıcı.

export type NotificationKey = 'duelIncoming' | 'duelResult' | 'friendRequest' | 'leagueInvite' | 'leaguePassed' | 'regionalChange';

type State = {
  notifications: Record<NotificationKey, boolean>;
  privateProfile: boolean;
  analytics: boolean;
  setNotification: (k: NotificationKey, v: boolean) => void;
  setPrivate: (v: boolean) => void;
  setAnalytics: (v: boolean) => void;
};

export const useSettings = create<State>((set) => ({
  notifications: { duelIncoming: true, duelResult: true, friendRequest: true, leagueInvite: true, leaguePassed: true, regionalChange: false },
  privateProfile: false,
  // Analitik varsayılan açık (docs/README karar listesi; docs/08 §4.3 risk notu).
  analytics: true,
  setNotification: (k, v) => set((s) => ({ notifications: { ...s.notifications, [k]: v } })),
  setPrivate: (privateProfile) => set({ privateProfile }),
  setAnalytics: (analytics) => set({ analytics }),
}));
