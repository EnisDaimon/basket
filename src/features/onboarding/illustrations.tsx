import { Image } from 'expo-image';

// A2 · Tanıtım görselleri: her sayfanın anlattığını gösteren gerçek fotoğraflar (345×300 oranında kırpıldı).
// Kaynak: Pexels (Pexels lisansı, ücretsiz ticari kullanım, atıf gerekmez).
//   place: pexels.com/photo/29135725 · shoot: pexels.com/photo/8084840 · climb: pexels.com/photo/5275032

const W = 345;
const H = 300;

const SCENES = {
  place: require('@/assets/images/onboarding/place.jpg'),
  shoot: require('@/assets/images/onboarding/shoot.jpg'),
  climb: require('@/assets/images/onboarding/climb.jpg'),
};

export type SceneName = keyof typeof SCENES;

export function OnboardingScene({ name, width }: { name: SceneName; width: number }) {
  return (
    <Image
      source={SCENES[name]}
      style={{ width, height: (H / W) * width, borderRadius: 4 }}
      contentFit="cover"
      transition={150}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
