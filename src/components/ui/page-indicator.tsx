import { View } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

/** Figma: Components / Page Indicator. */
export function PageIndicator({ count, index }: { count: number; index: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`${index + 1} / ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{ width: i === index ? 24 : 8, height: 8, backgroundColor: i === index ? colors['brand/primary'] : colors['border/subtle'] }}
        />
      ))}
    </View>
  );
}
