import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/theme-provider';

type Props = {
  header?: ReactNode;
  children: ReactNode;
  /** Altta sabit eylem alanı (birincil buton vb.). */
  footer?: ReactNode;
  /** İçerik yatay boşluğu: form ekranları 16, bilgi ekranları 24. */
  gutter?: 16 | 24;
  contentGap?: number;
};

/** Kaydırılabilir içerik + klavyeye göre kayan alt eylem alanı. */
export function Screen({ header, children, footer, gutter = 16, contentGap = 16 }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors['surface/base'] }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {header}
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: gutter, paddingTop: 24, paddingBottom: 24, gap: contentGap }}>
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { paddingHorizontal: 16, paddingTop: 8, gap: 8, alignItems: 'stretch' },
});
