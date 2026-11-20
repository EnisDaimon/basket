import { useTranslation } from 'react-i18next';

import { CHALLENGES } from '@/data/catalog';
import { CatalogScreen } from '@/features/play/catalog-screen';

/** B2 · Challenge kataloğu. */
export default function Catalog() {
  const { t } = useTranslation();
  return <CatalogScreen title={t('catalog.challengesTitle')} items={CHALLENGES} countKey="catalog.challengeCount" />;
}
