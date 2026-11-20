import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

type Props = {
  icon: IconName;
  tone?: 'neutral' | 'brand' | 'lime';
  size?: number;
};

/** Figma: Components / Icon Tile. */
export function IconTile({ icon, tone = 'neutral', size = 40 }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tone === 'brand' ? colors['brand/primary-subtle'] : colors['surface/sunken'],
        borderWidth: 1,
        borderColor: colors['border/subtle'],
      }}>
      <Icon
        name={icon}
        size={Math.round(size / 2)}
        color={tone === 'brand' ? 'brand/primary' : tone === 'lime' ? 'state/success' : 'text/primary'}
      />
    </View>
  );
}
