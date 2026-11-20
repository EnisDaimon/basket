import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';

import { Text } from './text';

type Props = {
  label: string;
  kind?: 'brand' | 'neutral';
  icon?: IconName;
  /** Nötr etikette ikon rengi (ör. şehir için state/success). */
  iconColor?: ColorToken;
};

/** Figma: Components / Tag. */
export function Tag({ label, kind = 'neutral', icon, iconColor }: Props) {
  const { colors } = useTheme();
  const brand = kind === 'brand';
  return (
    <View
      style={[
        styles.tag,
        brand
          ? { backgroundColor: colors['brand/primary'] }
          : { backgroundColor: colors['surface/sunken'], borderColor: colors['border/subtle'], borderWidth: 1 },
      ]}>
      {icon ? (
        <Icon name={icon} size={12} color={brand ? 'brand/primary-on' : (iconColor ?? 'text/secondary')} />
      ) : null}
      <Text variant="label/s" color={brand ? 'brand/primary-on' : 'text/secondary'}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
