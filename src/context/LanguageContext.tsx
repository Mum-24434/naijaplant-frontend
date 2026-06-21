'use client';
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export type Language = 'en' | 'yo' | 'ha' | 'ig';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (key) => key
});

type TranslationDict = Record<string, string | Record<string, string>>;

const LOCALES: Record<Language, () => Promise<TranslationDict>> = {
  en: () => import('@/locales/en.json').then(m => m.default as unknown as TranslationDict),
  yo: () => import('@/locales/yo.json').then(m => m.default as unknown as TranslationDict),
  ha: () => import('@/locales/ha.json').then(m => m.default as unknown as TranslationDict),
  ig: () => import('@/locales/ig.json').then(m => m.default as unknown as TranslationDict),
};

function getNestedValue(obj: TranslationDict, path: string): string {
  const keys = path.split('.');
  let current: TranslationDict | string = obj;
  for (const key of keys) {
    if (current === undefined || current === null) return path;
    if (typeof current === 'string') return path;
    current = (current as TranslationDict)[key] as TranslationDict | string;
  }
  return typeof current === 'string' ? current : path;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');
  const [translations, setTranslations] = useState<TranslationDict>({});

  useEffect(() => {
    const saved = localStorage.getItem('naijaplant-lang') as Language;
    if (saved && ['en', 'yo', 'ha', 'ig'].includes(saved)) {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    LOCALES[lang]().then(data => setTranslations(data));
  }, [lang]);

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('naijaplant-lang', newLang);
  }, []);

  const t = useCallback((key: string): string => {
    const val = getNestedValue(translations, key);
    return val !== key ? val : key;
  }, [translations]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  yo: 'Yoruba',
  ha: 'Hausa',
  ig: 'Igbo'
};
