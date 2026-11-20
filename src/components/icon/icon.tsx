import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme/theme-provider';
import type { ColorToken } from '@/theme/tokens';

import { iconPaths, type IconName } from './paths';

export type { IconName };

type Props = {
  name: IconName;
  size?: number;
  /** Tasarım token'ı. Token dışı renk gerekiyorsa `rawColor`. */
  color?: ColorToken;
  rawColor?: string;
};

export function Icon({ name, size = 24, color = 'text/primary', rawColor }: Props) {
  const { colors } = useTheme();
  const fill = rawColor ?? colors[color];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {iconPaths[name].map((d, i) => (
        <Path key={i} d={d} fill={fill} />
      ))}
    </Svg>
  );
}
