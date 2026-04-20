import type { Locale } from "@/lib/i18n/config";
import type { CoupleProfile } from "@/features/couple/model/types";
import { getTodayInputValue } from "@/features/couple/lib/utils";

export const LEGACY_STORAGE_KEY = "couple-profile-v1";
export const STORAGE_KEY = "couple-profile-v2";

export const defaultProfile: CoupleProfile = {
  startDate: getTodayInputValue(),
  leftName: "híu",
  rightName: "Chíp",
  leftBirthday: "",
  rightBirthday: "",
  leftZodiac: "",
  rightZodiac: "",
  leftAvatar: "/avatar-left-default.svg",
  rightAvatar: "/avatar-right-default.svg",
  backgroundImage: "/couple-bg-default.svg",
};

export const zodiacKeys = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

export type ZodiacKey = (typeof zodiacKeys)[number];

export const localeToIntlMap: Record<Locale, string> = {
  vi: "vi-VN",
  en: "en-US",
  zh: "zh-CN",
};