import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import tr from './locales/tr.json';

// MVP'de yalnızca Türkçe (docs/02-teknik-gereksinimler.md §3.1).
// Bütün kullanıcı metinleri bu dosyalardan gelir.
const i18n = createInstance();
void i18n.use(initReactI18next).init({
  lng: 'tr',
  fallbackLng: 'tr',
  resources: { tr: { translation: tr } },
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
