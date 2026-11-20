import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { useTheme } from '@/theme/theme-provider';

import { Text } from './text';

type Provider = 'apple' | 'google' | 'email';

/**
 * Figma: Components / Social Button.
 * Apple ve Google butonları mağaza incelemesinden önce marka kurallarına göre kontrol edilmeli.
 */
export function SocialButton({ provider, label, onPress, loading }: { provider: Provider; label: string; onPress: () => void; loading?: boolean }) {
  const { colors } = useTheme();
  const apple = provider === 'apple';
  const fg = apple ? colors['text/inverse'] : colors['text/primary'];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        apple
          ? { backgroundColor: colors['text/primary'] }
          : {
              backgroundColor: colors['surface/raised'],
              borderColor: provider === 'email' ? colors['text/primary'] : colors['border/subtle'],
              borderWidth: provider === 'email' ? 1.5 : 1,
            },
        pressed && { opacity: 0.8 },
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          <Icon name={provider === 'email' ? 'mail' : provider} size={20} rawColor={fg} />
          <Text variant="label/m" style={{ color: fg }}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
