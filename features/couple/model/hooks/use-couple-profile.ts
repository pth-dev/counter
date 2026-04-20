"use client";

import type { ChangeEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  clearStoredProfileImages,
  readStoredProfileImages,
  type StoredProfileFields,
  type StoredProfileImages,
  writeStoredProfileImages,
} from "@/features/couple/lib/profile-storage";
import { fileToOptimizedDataUrl } from "@/features/couple/lib/utils";
import { defaultProfile, LEGACY_STORAGE_KEY, STORAGE_KEY } from "@/features/couple/model/constants";
import type { CoupleProfile, ProfileImageKey } from "@/features/couple/model/types";

type UseCoupleProfileArgs = {
  imageFileOnlyLabel: string;
  imageUpdatedLabel: string;
  imageUpdateFailedLabel: string;
  themeResetLabel: string;
  onStatusChange: (value: string) => void;
};

export type UseCoupleProfileResult = {
  profile: CoupleProfile;
  setProfile: React.Dispatch<React.SetStateAction<CoupleProfile>>;
  onImageUpload: (event: ChangeEvent<HTMLInputElement>, key: ProfileImageKey) => Promise<void>;
  resetProfile: () => void;
};

const PROFILE_STORAGE_DEBOUNCE_MS = 250;
const IMAGE_STORAGE_DEBOUNCE_MS = 280;

function pickProfileFields(profile: CoupleProfile): StoredProfileFields {
  return {
    startDate: profile.startDate,
    leftName: profile.leftName,
    rightName: profile.rightName,
    leftBirthday: profile.leftBirthday,
    rightBirthday: profile.rightBirthday,
    leftZodiac: profile.leftZodiac,
    rightZodiac: profile.rightZodiac,
  };
}

function pickProfileImages(profile: CoupleProfile): StoredProfileImages {
  return {
    backgroundImage: profile.backgroundImage,
    leftAvatar: profile.leftAvatar,
    rightAvatar: profile.rightAvatar,
  };
}

function readStoredProfile() {
  if (typeof window === "undefined") {
    return defaultProfile;
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
      ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);

    if (!saved) {
      return defaultProfile;
    }

    const parsed = JSON.parse(saved) as Partial<CoupleProfile>;
    return { ...defaultProfile, ...parsed };
  } catch {
    return defaultProfile;
  }
}

export function useCoupleProfile({
  imageFileOnlyLabel,
  imageUpdatedLabel,
  imageUpdateFailedLabel,
  themeResetLabel,
  onStatusChange,
}: UseCoupleProfileArgs): UseCoupleProfileResult {
  const [profile, setProfile] = useState<CoupleProfile>(readStoredProfile);
  const [isImageHydrated, setIsImageHydrated] = useState(false);
  const hasPersistedImagesRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const hydrateStoredImages = async () => {
      try {
        const storedImages = await readStoredProfileImages();

        if (cancelled) {
          return;
        }

        if (storedImages) {
          hasPersistedImagesRef.current = true;
          setProfile((prev) => ({ ...prev, ...storedImages }));
        }
      } finally {
        if (!cancelled) {
          setIsImageHydrated(true);
        }
      }
    };

    void hydrateStoredImages();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const storedFields = pickProfileFields(profile);

    const timer = window.setTimeout(() => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedFields));

      if (hasPersistedImagesRef.current) {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    }, PROFILE_STORAGE_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [
    profile.leftBirthday,
    profile.leftName,
    profile.leftZodiac,
    profile.rightBirthday,
    profile.rightName,
    profile.rightZodiac,
    profile.startDate,
  ]);

  useEffect(() => {
    if (!isImageHydrated) {
      return;
    }

    let cancelled = false;
    const storedImages = pickProfileImages(profile);

    const timer = window.setTimeout(() => {
      void writeStoredProfileImages(storedImages)
        .then(() => {
          if (cancelled) {
            return;
          }

          hasPersistedImagesRef.current = true;
          window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        })
        .catch(() => {
          if (!cancelled) {
            onStatusChange(imageUpdateFailedLabel);
          }
        });
    }, IMAGE_STORAGE_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    imageUpdateFailedLabel,
    isImageHydrated,
    onStatusChange,
    profile.backgroundImage,
    profile.leftAvatar,
    profile.rightAvatar,
  ]);

  const onImageUpload = useCallback(
    async (event: ChangeEvent<HTMLInputElement>, key: ProfileImageKey) => {
      const file = event.target.files?.[0];

      if (!file || !file.type.startsWith("image/")) {
        onStatusChange(imageFileOnlyLabel);
        return;
      }

      try {
        const dataUrl = await fileToOptimizedDataUrl(file, {
          maxSize: key === "backgroundImage" ? 1280 : 512,
          quality: 0.84,
        });

        setProfile((prev) => ({ ...prev, [key]: dataUrl }));
        onStatusChange(imageUpdatedLabel);
      } catch {
        onStatusChange(imageUpdateFailedLabel);
      }
    },
    [imageFileOnlyLabel, imageUpdateFailedLabel, imageUpdatedLabel, onStatusChange],
  );

  const resetProfile = useCallback(() => {
    setProfile(defaultProfile);
    void clearStoredProfileImages();
    onStatusChange(themeResetLabel);
  }, [onStatusChange, themeResetLabel]);

  return {
    profile,
    setProfile,
    onImageUpload,
    resetProfile,
  };
}
