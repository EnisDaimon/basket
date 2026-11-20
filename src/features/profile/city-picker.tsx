import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon/icon';
import { NavBar } from '@/components/navigation/nav-bar';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { CITIES_SORTED } from '@/data/cities';
import { useTheme } from '@/theme/theme-provider';

type Props = { visible: boolean; value?: string; onSelect: (city: string) => void; onClose: () => void };

const norm = (s: string) => s.toLocaleLowerCase('tr-TR');

/** 81 il, aramalı şehir seçici (A8, E7). */
export function CityPicker({ visible, value, onSelect, onClose }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const list = useMemo(() => (q ? CITIES_SORTED.filter((c) => norm(c).includes(norm(q))) : CITIES_SORTED), [q]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.flex, { backgroundColor: colors['surface/base'] }]}>
        <NavBar title={t('profileSetup.city')} backIcon="close" onBack={onClose} />
        <View style={styles.search}>
          <TextField label={t('profileSetup.citySearch')} leadingIcon="search" value={q} onChangeText={setQ} autoFocus autoCorrect={false} />
        </View>
        <FlatList
          data={list}
          keyExtractor={(c) => c}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          renderItem={({ item }) => {
            const sel = item === value;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                onPress={() => {
                  onSelect(item);
                  setQ('');
                }}
                style={[styles.row, { borderBottomColor: colors['border/subtle'], backgroundColor: sel ? colors['rank/me'] : colors['surface/raised'] }]}>
                <Text variant="body/m" style={styles.flex}>
                  {item}
                </Text>
                {sel ? <Icon name="check" size={20} color="brand/primary" /> : null}
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: { padding: 16 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1 },
});
