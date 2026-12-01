import { useLocalSearchParams } from 'expo-router';

import { lightForScheme, type CourtLight } from '@/components/cards/court-art';
import { CourtGuideScreen } from '@/features/play/court-guide-screen';
import { useTheme } from '@/theme/theme-provider';

/** Saha rehberi (Oyna'daki gece/gündüz kartından). `?light=night|day`, yoksa temaya göre. */
export default function CourtGuide() {
  const { light } = useLocalSearchParams<{ light?: CourtLight }>();
  const { scheme } = useTheme();
  return <CourtGuideScreen initialLight={light === 'night' || light === 'day' ? light : lightForScheme(scheme)} />;
}
