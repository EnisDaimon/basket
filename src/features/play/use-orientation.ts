import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';

/**
 * B8, B9, B10, B11 yatay; diğer ekranlar dikey (docs/03 §2, docs/06 §1).
 * Ekran açıkken yatay kilitler, çıkarken dikeye döndürür.
 */
export function useLandscape() {
  useEffect(() => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, []);
}

export function usePortrait() {
  useEffect(() => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
  }, []);
}
