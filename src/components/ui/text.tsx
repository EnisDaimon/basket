import { Children, type ReactNode } from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';
import { textStyle, textVariants, type TextVariant } from '@/theme/typography';

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  color?: ColorToken;
  children?: ReactNode;
};

/** Büyük harf, Türkçe kurallarıyla: "Giriş" → "GİRİŞ", "ı" → "I". */
function upperTr(node: ReactNode): ReactNode {
  return Children.map(node, (child) =>
    typeof child === 'string' ? child.toLocaleUpperCase('tr-TR') : child,
  );
}

export function Text({ variant = 'body/m', color = 'text/primary', style, children, ...rest }: TextProps) {
  const { colors } = useTheme();
  const upper = textVariants[variant].uppercase;
  return (
    <RNText {...rest} style={[textStyle(variant), { color: colors[color] }, style]}>
      {upper ? upperTr(children) : children}
    </RNText>
  );
}
