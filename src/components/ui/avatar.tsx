import { View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

/** Varsayılan avatar. Gizli oyuncu: soluk zemin (docs/08 §6: fotoğraf yerine varsayılan avatar). */
export function Avatar({ size = 36, hidden = false }: { size?: number; hidden?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: hidden ? colors['text/disabled'] : colors['surface/inverse'],
      }}>
      <Icon name="user-fill" size={Math.round(size * 0.55)} color="text/inverse" />
    </View>
  );
}
