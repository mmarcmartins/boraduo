import { ptBR } from "./dictionaries/pt-BR";
import { en } from "./dictionaries/en";
import type { Locale, TranslationDictionary } from "./types";

export const LOCALE_STORAGE_KEY = "boraduo:locale";
export const LOCALE_CHANGE_EVENT = "boraduo:locale-change";
export const DEFAULT_LOCALE: Locale = "pt-BR";

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  "pt-BR": ptBR,
  en,
};

const listeners = new Set<() => void>();
let currentLocale: Locale = DEFAULT_LOCALE;
let initialized = false;

export function parseLocale(value: unknown): Locale | null {
  if (value === "pt-BR" || value === "en") {
    return value;
  }
  return null;
}

function syncDocumentLang(locale: Locale): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") {
    return;
  }
  initialized = true;

  try {
    const stored = parseLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    if (stored) {
      currentLocale = stored;
    }
  } catch {
    currentLocale = DEFAULT_LOCALE;
  }

  syncDocumentLang(currentLocale);

  window.addEventListener(LOCALE_CHANGE_EVENT, (event: Event) => {
    const customEvent = event as CustomEvent<{ locale?: unknown }>;
    const next = parseLocale(customEvent.detail?.locale);
    if (next && next !== currentLocale) {
      currentLocale = next;
      syncDocumentLang(next);
      notifyListeners();
    }
  });

  window.addEventListener("storage", (event: StorageEvent) => {
    if (event.key !== LOCALE_STORAGE_KEY) {
      return;
    }
    const next = parseLocale(event.newValue);
    if (next && next !== currentLocale) {
      currentLocale = next;
      syncDocumentLang(next);
      notifyListeners();
    }
  });
}

export function getLocale(): Locale {
  ensureInitialized();
  return currentLocale;
}

export function getServerLocale(): Locale {
  return DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale = getLocale()): TranslationDictionary {
  return DICTIONARIES[locale];
}

export function setLocale(next: Locale): void {
  ensureInitialized();
  if (next === currentLocale) {
    syncDocumentLang(next);
    return;
  }

  currentLocale = next;
  syncDocumentLang(next);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      void 0;
    }

    window.dispatchEvent(
      new CustomEvent(LOCALE_CHANGE_EVENT, { detail: { locale: next } }),
    );
  }

  notifyListeners();
}

export function toggleLocale(): Locale {
  const next: Locale = getLocale() === "pt-BR" ? "en" : "pt-BR";
  setLocale(next);
  return next;
}

export function subscribeLocale(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
