import type { Dictionary } from "@/lib/i18n/dictionaries";

export type CoupleProfile = {
  startDate: string;
  leftName: string;
  rightName: string;
  leftBirthday: string;
  rightBirthday: string;
  leftZodiac: string;
  rightZodiac: string;
  leftAvatar: string;
  rightAvatar: string;
  backgroundImage: string;
};

export type CoupleResult = {
  days: number;
  error: string;
};

export type PermissionState = NotificationPermission | "unsupported";

export type ProfileImageKey = "backgroundImage" | "leftAvatar" | "rightAvatar";

export type CoupleDictionary = Dictionary;