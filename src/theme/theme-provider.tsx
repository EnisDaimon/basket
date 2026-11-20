import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { palette, type ColorScheme, type Colors } from './tokens';

/** Kullanıcı tercihi: sistem, açık ya da koyu. Varsayılan sistem ayarı. */
export type SchemePreference = 'system' | ColorScheme;

type ThemeValue = {
  scheme: ColorScheme;
  colors: Colors;
  preference: SchemePreference;
  setPreference: (p: SchemePreference) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPreference] = useState<SchemePreference>('system');
  const scheme: ColorScheme =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  const value = useMemo<ThemeValue>(
    () => ({ scheme, colors: palette[scheme], preference, setPreference }),
    [scheme, preference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme, ThemeProvider içinde kullanılmalı');
  return ctx;
}

/**
 * Oyun ekranları (B6-B11) temadan bağımsız her zaman koyu kalır
 * (docs/04-tasarim.md §2). Bu ekranlar alt ağacı bununla sarar.
 */
export function ForcedScheme({ scheme, children }: { scheme: ColorScheme; children: ReactNode }) {
  const parent = useTheme();
  const value = useMemo<ThemeValue>(
    () => ({ ...parent, scheme, colors: palette[scheme] }),
    [parent, scheme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
