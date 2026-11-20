import { View } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

import { Card } from './card';
import { Text } from './text';

/** Figma: Result Zone Row (B12 bölge dökümü). */
export function ResultZoneRow({ zone, made, attempts }: { zone: string; made: number; attempts: number }) {
  const { colors } = useTheme();
  const ratio = attempts ? made / attempts : 0;
  return (
    <Card kind="row" style={{ paddingVertical: 12, paddingHorizontal: 16, gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="body/l">{zone}</Text>
        <Text variant="numeric" color="state/success">{`${made}/${attempts}`}</Text>
      </View>
      <View style={{ height: 6, backgroundColor: colors['surface/sunken'] }}>
        <View style={{ height: 6, width: `${Math.round(ratio * 100)}%`, backgroundColor: colors['brand/secondary'] }} />
      </View>
    </Card>
  );
}
