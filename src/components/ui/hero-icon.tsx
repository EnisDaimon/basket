import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

/** Bilgi ekranlarındaki 112pt ikon kutusu (A7, A9, B5, B14, F2...). */
export function HeroIcon({ icon, tone = 'brand' }: { icon: IconName; tone?: 'brand' | 'error' }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: 112,
        height: 112,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors['brand/primary-subtle'],
        borderWidth: 1,
        borderColor: tone === 'error' ? colors['game/invalid'] : colors['border/subtle'],
      }}>
      <Icon name={icon} size={56} color="brand/primary" />
    </View>
  );
}
