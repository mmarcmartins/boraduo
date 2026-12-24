import { useSyncExternalStore } from "react";
import {
  getDictionary,
  getLocale,
  getServerLocale,
  setLocale,
  subscribeLocale,
  toggleLocale,
} from "./store";
import type { Locale, TranslationDictionary } from "./types";

export interface UseI18nResult {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => Locale;
  t: TranslationDictionary;
}

export function useI18n(): UseI18nResult {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocale,
    getServerLocale,
  );

  return {
    locale,
    setLocale,
    toggleLocale,
    t: getDictionary(locale),
  };
}
