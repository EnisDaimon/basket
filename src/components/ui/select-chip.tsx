import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

import { Text } from './text';

type Option<T> = { value: T; label: string };

/** Figma: Components / Select Chip. Dokununca alttan seçenek listesi açılır. */
export function SelectChip<T extends string>({ title, options, value, onChange }: { title: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${current?.label ?? ''}`}
        onPress={() => setOpen(true)}
        style={[styles.chip, { backgroundColor: colors['surface/raised'], borderColor: colors['border/subtle'] }]}>
        <Text variant="label/s" numberOfLines={1} style={styles.chipText}>
          {current?.label}
        </Text>
        <Icon name="chevron-down" size={18} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={[styles.backdrop, { backgroundColor: colors['surface/hud'] }]} onPress={() => setOpen(false)} accessibilityLabel={title} />
        <View style={[styles.sheet, { backgroundColor: colors['surface/raised'], paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={[styles.grabber, { backgroundColor: colors['border/subtle'] }]} />
          <Text variant="title/m" style={styles.title}>
            {title}
          </Text>
          <ScrollView style={styles.list}>
            {options.map((o) => {
              const sel = o.value === value;
              return (
                <Pressable
                  key={o.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  style={[styles.row, { borderBottomColor: colors['border/subtle'], backgroundColor: sel ? colors['rank/me'] : undefined }]}>
                  <Text variant="body/m" style={styles.flex}>
                    {o.label}
                  </Text>
                  {sel ? <Icon name="check" size={20} color="brand/primary" /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chip: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 14, paddingRight: 10, borderWidth: 1, maxWidth: 200 },
  chipText: { flexShrink: 1 },
  backdrop: { flex: 1 },
  sheet: { paddingTop: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8, maxHeight: '70%' },
  grabber: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center' },
  title: { paddingHorizontal: 16, paddingVertical: 12 },
  list: { flexGrow: 0 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1 },
});
