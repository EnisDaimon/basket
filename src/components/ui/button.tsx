import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';
import { elevation, layout, type ColorToken } from '@/theme/tokens';

import { Text } from './text';

export type ButtonStyle = 'primary' | 'secondary' | 'outline' | 'text';

type Props = {
  label: string;
  onPress?: () => void;
  kind?: ButtonStyle;
  disabled?: boolean;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  /** Satırı doldurur (auto-layout FILL). */
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

/**
 * Figma: Components / Button.
 * primary = ekran başına bir tane (OYNA) · secondary = limon onay (KABUL ET)
 * outline = ikincil eylem (DÜELLO GÖNDER) · text = kart içi aksiyon (GİRİŞ →)
 */
export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
  leadingIcon,
  trailingIcon,
  fill = false,
  style,
  accessibilityHint,
}: Props) {
  const { colors } = useTheme();

  const fg: ColorToken = disabled
    ? kind === 'text' || kind === 'outline'
      ? 'text/disabled'
      : 'brand/primary-on'
    : kind === 'primary'
      ? 'brand/primary-on'
      : kind === 'secondary'
        ? 'text/on-accent'
        : kind === 'outline'
          ? 'text/primary'
          : 'brand/primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      hitSlop={kind === 'text' ? 8 : undefined}
      style={({ pressed }) => {
        const base: ViewStyle[] = [styles.base, kind === 'text' ? styles.text : styles.box];
        if (fill) base.push(styles.fill);
        if (kind === 'primary') {
          base.push({
            backgroundColor: disabled ? colors['text/disabled'] : colors['brand/primary'],
            boxShadow: disabled || pressed ? undefined : elevation[2],
          });
        } else if (kind === 'secondary') {
          base.push({
            backgroundColor: disabled ? colors['text/disabled'] : colors['brand/secondary'],
            borderWidth: disabled ? 0 : 1,
            borderColor: colors['brand/secondary-border'],
          });
        } else if (kind === 'outline') {
          base.push({
            backgroundColor: pressed ? colors['surface/sunken'] : colors['surface/raised'],
            borderWidth: 1.5,
            borderColor: disabled ? colors['border/subtle'] : colors['text/primary'],
          });
        }
        if (pressed && (kind === 'primary' || kind === 'secondary' || kind === 'text')) {
          base.push({ opacity: 0.8 });
        }
        return [base, style];
      }}>
      {leadingIcon ? <Icon name={leadingIcon} size={18} color={fg} /> : null}
      <Text variant={kind === 'text' ? 'label/s' : 'label/m'} color={fg}>
        {label}
      </Text>
      {trailingIcon ? (
        <View>
          <Icon name={trailingIcon} size={kind === 'text' ? 14 : 16} color={fg} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  box: { minHeight: 48, paddingHorizontal: 24, gap: 8 },
  text: { minHeight: layout.minTouchTarget, alignSelf: 'flex-start', gap: 4 },
  fill: { alignSelf: 'stretch', flexGrow: 1, flexBasis: 0 },
});
