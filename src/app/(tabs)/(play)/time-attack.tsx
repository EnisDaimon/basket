import { useTranslation } from 'react-i18next';

import { TIME_ATTACKS } from '@/data/catalog';
import { CatalogScreen } from '@/features/play/catalog-screen';

/** B3 · Zamana karşı görev listesi. */
export default function TimeAttack() {
  const { t } = useTranslation();
  return <CatalogScreen title={t('catalog.timeTitle')} items={TIME_ATTACKS} countKey="catalog.timeCount" />;
}
