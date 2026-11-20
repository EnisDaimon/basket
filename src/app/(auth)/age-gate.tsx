import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/layout/screen';
import { NavBar } from '@/components/navigation/nav-bar';
import { Button } from '@/components/ui/button';
import { HeroIcon } from '@/components/ui/hero-icon';
import { Text } from '@/components/ui/text';

/** A9 · Yaş engeli. 13 yaşından küçükse hesap oluşturulmaz; cihazda 24 saat yeniden kayıt engellenir (docs/08 §5). */
export default function AgeGate() {
  const { t } = useTranslation();
  const close = () => router.replace('/sign-in');
  return (
    <Screen gutter={24} contentGap={24} header={<NavBar backIcon="close" bare onBack={close} />} footer={<Button label={t('common.ok')} onPress={close} />}>
      <HeroIcon icon="lock" />
      <Text variant="title/l" accessibilityRole="header">
        {t('ageGate.title')}
      </Text>
      <Text variant="body/m" color="text/secondary">
        {t('ageGate.body')}
      </Text>
    </Screen>
  );
}
