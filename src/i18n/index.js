// talkboard/src/i18n/index.js
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en'
import ur from './ur'
import { cache } from '../lib/cache'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ur: { translation: ur } },
  lng: cache.get('lang', 'en'),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
