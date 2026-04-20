export { defaultProfile, localeToIntlMap, STORAGE_KEY, zodiacKeys } from "@/features/couple/model/constants";
export type { ZodiacKey } from "@/features/couple/model/constants";

export { useCoupleState } from "@/features/couple/model/use-couple-state";
export type { UseCoupleStateResult } from "@/features/couple/model/use-couple-state";

export {
  useCoupleCounter,
  useCoupleInstall,
  useCoupleNativeApis,
  useCoupleNotifications,
  useCoupleProfile,
} from "@/features/couple/model/hooks";
export type {
  UseCoupleCounterResult,
  UseCoupleInstallResult,
  UseCoupleNativeApisResult,
  UseCoupleNotificationsResult,
  UseCoupleProfileResult,
} from "@/features/couple/model/hooks";

export type {
  CoupleDictionary,
  CoupleProfile,
  CoupleResult,
  PermissionState,
  ProfileImageKey,
} from "@/features/couple/model/types";
