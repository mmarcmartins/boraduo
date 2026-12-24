import type { ptBR } from "./dictionaries/pt-BR";

export type Locale = "pt-BR" | "en";

type DeepStringify<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>;
};

export type TranslationDictionary = DeepStringify<typeof ptBR>;
