import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon/icon';
import { Text } from '@/components/ui/text';
import { useSystem } from '@/features/system/system-store';

/** F3 · "Çevrimdışısın" bandı. Ana sekmelerin üst barının altında. */
export function OfflineBanner() {
  const { t } = useTranslation();
  const online = useSystem((s) => s.online);
  if (online) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.band}>
      <Icon name="wifi-off" size={18} rawColor="#FFFFFF" />
      <Text variant="body/s" style={styles.text}>
        {t('system.offlineBanner')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Her iki temada koyu bant (Figma F3).
  band: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#111118' },
  text: { flex: 1, color: '#FFFFFF' },
});
