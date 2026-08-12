'use client';

import React, { createContext, useContext, useSyncExternalStore } from 'react';
import { LanguageCode, getTranslation } from '@/translations';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (path: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'app_language';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('languagechange_custom', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('languagechange_custom', callback);
  };
}

function getSnapshot(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode;
    if (saved === 'en' || saved === 'am' || saved === 'om') {
      return saved;
    }
  } catch {
    // Ignore localStorage errors
  }
  return 'en';
}

function getServerSnapshot(): LanguageCode {
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLanguage = (lang: LanguageCode) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      window.dispatchEvent(new Event('languagechange_custom'));
    } catch {
      // Ignore localStorage errors
    }
  };

  const t = (path: string, params?: Record<string, string | number>): string => {
    return getTranslation(language, path, params);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
