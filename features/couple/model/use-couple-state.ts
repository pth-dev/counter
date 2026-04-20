"use client";

import type { ChangeEvent } from "react";
import { useEffect, useState } from "react";

import {
  useCoupleCounter,
  useCoupleInstall,
  useCoupleNativeApis,
  useCoupleNotifications,
  useCoupleProfile,
} from "@/features/couple/model/hooks";
import type { UseCoupleNativeApisResult } from "@/features/couple/model/hooks";
import type {
  CoupleDictionary,
  CoupleProfile,
  CoupleResult,
  ProfileImageKey,
} from "@/features/couple/model/types";

export type UseCoupleStateResult = {
  profile: CoupleProfile;
  setProfile: React.Dispatch<React.SetStateAction<CoupleProfile>>;
  today: string;
  status: string;
  result: CoupleResult;
  progressDegrees: number;
  permissionLabel: string;
  onImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
    key: ProfileImageKey,
  ) => Promise<void>;
  canInstall: boolean;
  showIosInstallHint: boolean;
  installApp: () => Promise<void>;
  reloadApp: () => void;
  nativeApi: UseCoupleNativeApisResult;
  enableNotifications: () => Promise<void>;
  disableNotifications: () => Promise<void>;
  sendTestNotification: () => Promise<void>;
  resetProfile: () => void;
};

export function useCoupleState(dictionary: CoupleDictionary): UseCoupleStateResult {
  const [status, setStatus] = useState(dictionary.status.ready);

  useEffect(() => {
    setStatus(dictionary.status.ready);
  }, [dictionary.status.ready]);

  const { profile, setProfile, onImageUpload, resetProfile } = useCoupleProfile({
    imageFileOnlyLabel: dictionary.status.imageFileOnly,
    imageUpdatedLabel: dictionary.status.imageUpdated,
    imageUpdateFailedLabel: dictionary.status.imageUpdateFailed,
    themeResetLabel: dictionary.status.themeReset,
    onStatusChange: setStatus,
  });

  const { result, progressDegrees, today } = useCoupleCounter({
    startDate: profile.startDate,
    invalidDateLabel: dictionary.status.invalidDate,
    futureDateLabel: dictionary.status.futureDate,
  });

  const { permissionLabel, enableNotifications, sendTestNotification, disableNotifications } = useCoupleNotifications({
    dictionary,
    days: result.days,
    hasError: Boolean(result.error),
    targetDate: profile.startDate,
    onStatusChange: setStatus,
  });

  const { canInstall, showIosInstallHint, promptInstall, reloadApp } = useCoupleInstall({
    installPromptUnsupportedLabel: dictionary.status.installPromptUnsupported,
    installAcceptedLabel: dictionary.status.installAccepted,
    installDismissedLabel: dictionary.status.installDismissed,
    appReloadingLabel: dictionary.status.appReloading,
    onStatusChange: setStatus,
  });

  const nativeApi = useCoupleNativeApis({
    dictionary,
    days: result.days,
    hasError: Boolean(result.error),
    startDate: profile.startDate,
    today,
    onStatusChange: setStatus,
  });

  return {
    profile,
    setProfile,
    today,
    status,
    result,
    progressDegrees,
    permissionLabel,
    onImageUpload,
    canInstall,
    showIosInstallHint,
    installApp: promptInstall,
    reloadApp,
    nativeApi,
    enableNotifications,
    disableNotifications,
    sendTestNotification,
    resetProfile,
  };
}
