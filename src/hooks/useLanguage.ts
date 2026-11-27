import { useState, useEffect, useCallback } from 'react';
import { Language, translations } from '../i18n/translations';

const LANG_STORAGE_KEY = 'masuk_sude_language';

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'id';
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'id' || stored === 'en') {
        return stored;
      }
    } catch {
      // Ignore
    }
    return 'id'; // default remains Indonesian as requested
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'id' ? 'en' : 'id');
  }, [language, setLanguage]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = translations[language];

  return {
    language,
    setLanguage,
    toggleLanguage,
    t,
    isIndonesian: language === 'id',
    isEnglish: language === 'en',
  };
}
