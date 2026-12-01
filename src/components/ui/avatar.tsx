import { Image } from 'expo-image';
import { View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { useMe } from '@/features/profile/use-me';
import { useTheme } from '@/theme/theme-provider';

/**
 * Profil fotoğrafı ya da varsayılan avatar. Gizli oyuncu: soluk zemin, fotoğraf gösterilmez
 * (docs/08 §6: fotoğraf yerine varsayılan avatar).
 */
export function Avatar({ size = 36, hidden = false, uri, me = false }: { size?: number; hidden?: boolean; uri?: string | null; me?: boolean }) {
  if (me) return <MyAvatar size={size} />;
  return <AvatarView size={size} hidden={hidden} uri={uri} />;
}

/** Giriş yapan oyuncunun fotoğrafı: profil ekranında yüklenen fotoğraf her yerde aynı görünür. */
function MyAvatar({ size }: { size: number }) {
  const { avatarUri } = useMe();
  return <AvatarView size={size} uri={avatarUri} />;
}

function AvatarView({ size, hidden = false, uri }: { size: number; hidden?: boolean; uri?: string | null }) {
  const { colors } = useTheme();
  const box = { width: size, height: size, borderRadius: 4 };
  if (uri && !hidden) {
    return <Image source={{ uri }} style={[box, { backgroundColor: colors['surface/sunken'] }]} contentFit="cover" transition={150} accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={[box, { alignItems: 'center', justifyContent: 'center', backgroundColor: hidden ? colors['text/disabled'] : colors['surface/inverse'] }]}>
      <Icon name="user-fill" size={Math.round(size * 0.55)} color="text/inverse" />
    </View>
  );
}
