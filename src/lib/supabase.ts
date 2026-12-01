import 'expo-sqlite/localStorage/install';
import './crypto-polyfill';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import type { Database } from './database.types';

// Açık (publishable) değerler; veri RLS ile korunur. Gizli anahtar asla uygulamaya girmez.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** .env yoksa uygulama sahte servislerle çalışır (tasarım ve geliştirme için). */
export const isSupabaseConfigured = Boolean(url && key);

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(url!, key!, {
      auth: {
        // Oturum cihazda expo-sqlite localStorage'da (docs.expo.dev/guides/using-supabase, Kas 2026).
        // EAS sunucu paketi Node'da çalışır; orada localStorage yok.
        storage: typeof localStorage !== 'undefined' ? localStorage : undefined,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        // E-posta doğrulama ve şifre sıfırlama linkleri ?code= ile döner (auth/callback).
        flowType: 'pkce',
      },
    })
  : null;

if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}

/** Supabase yapılandırılmış olmalı; mock yolunda çağrılmaz. */
export function db() {
  if (!supabase) throw new Error('Supabase yapılandırılmadı (.env)');
  return supabase;
}
