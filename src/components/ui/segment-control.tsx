import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme/theme-provider';
import { elevation } from '@/theme/tokens';

import { Text } from './text';

/** Figma: Components / Segment Item (kapsayıcı: surface/sunken, 4pt iç boşluk). */
export function SegmentControl<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: 'row', gap: 4, padding: 4, backgroundColor: colors['surface/sunken'], borderWidth: 1, borderColor: colors['border/subtle'] }}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: sel ? colors['surface/raised'] : undefined,
              borderWidth: sel ? 1 : 0,
              borderColor: colors['border/subtle'],
              boxShadow: sel ? elevation[1] : undefined,
            }}>
            <Text variant="label/s" color={sel ? 'text/primary' : 'text/tertiary'} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
