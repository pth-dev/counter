export const locales = ["vi", "en", "zh"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "vi";

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function detectPreferredLocale(acceptLanguage: string | null): Locale {
  const value = (acceptLanguage ?? "").toLowerCase();

  if (value.includes("zh")) {
    return "zh";
  }

  if (value.includes("vi")) {
    return "vi";
  }

  return "en";
}