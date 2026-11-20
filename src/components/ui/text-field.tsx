import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Icon, type IconName } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';
import { textStyle } from '@/theme/typography';

import { Text } from './text';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  trailingIconColor?: ColorToken;
  helper?: string;
  helperColor?: ColorToken;
  error?: string;
  disabled?: boolean;
  /** Şifre alanı: göz ikonuyla göster/gizle. */
  secure?: boolean;
  /** Seçici alanlar (tarih, şehir): yazılamaz, dokununca onPress çalışır. */
  onPress?: () => void;
};

/** Figma: Components / Text Field. */
export const TextField = forwardRef<TextInputInstance, Props>(function TextField(
  { label, leadingIcon, trailingIcon, trailingIconColor, helper, helperColor, error, disabled, secure, onPress, value, placeholder, ...input },
  ref,
) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const borderColor = error ? colors['game/invalid'] : focused ? colors['text/primary'] : colors['border/subtle'];
  const borderWidth = error || focused ? 1.5 : 1;
  const iconColor: ColorToken = disabled ? 'text/disabled' : 'text/tertiary';

  const field = (
    <View
      style={[
        styles.field,
        { borderColor, borderWidth, backgroundColor: disabled ? colors['surface/sunken'] : colors['surface/raised'] },
      ]}>
      {leadingIcon ? <Icon name={leadingIcon} size={20} color={iconColor} /> : null}
      {onPress ? (
        <Text variant="body/m" color={value ? (disabled ? 'text/disabled' : 'text/primary') : 'text/tertiary'} style={styles.flex}>
          {value || placeholder}
        </Text>
      ) : (
        <TextInput
          ref={ref}
          {...input}
          value={value}
          placeholder={placeholder}
          editable={!disabled}
          secureTextEntry={secure ? hidden : undefined}
          placeholderTextColor={colors['text/tertiary']}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[textStyle('body/m'), styles.flex, styles.input, { color: colors[disabled ? 'text/disabled' : 'text/primary'] }]}
        />
      )}
      {secure ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(hidden ? 'auth.showPassword' : 'auth.hidePassword')}
          onPress={() => setHidden((h) => !h)}
          hitSlop={12}>
          <Icon name={hidden ? 'eye' : 'eye-off'} size={20} color="text/tertiary" />
        </Pressable>
      ) : trailingIcon ? (
        <Icon name={trailingIcon} size={20} color={trailingIconColor ?? iconColor} />
      ) : null}
    </View>
  );

  return (
    <View style={styles.wrap}>
      <Text variant="label/s" color="text/secondary">
        {label}
      </Text>
      {onPress ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value || placeholder || ''}`} disabled={disabled} onPress={onPress}>
          {field}
        </Pressable>
      ) : (
        field
      )}
      {error || helper ? (
        <Text variant="body/s" color={error ? 'game/invalid' : (helperColor ?? 'text/tertiary')} accessibilityLiveRegion="polite">
          {error ?? helper}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  flex: { flex: 1 },
  input: { paddingVertical: 12 },
});
