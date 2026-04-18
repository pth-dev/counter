"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

import { defaultProfile, STORAGE_KEY } from "@/features/couple/model/constants";
import type {
  CoupleDictionary,
  CoupleProfile,
  CoupleResult,
  PermissionState,
  ProfileImageKey,
} from "@/features/couple/model/types";
import {
  fileToOptimizedDataUrl,
  MS_PER_DAY,
  parseInputDate,
  startOfDay,
  urlBase64ToUint8Array,
} from "@/features/couple/lib/utils";

type BadgeNavigator = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

export type UseCoupleStateResult = {
  profile: CoupleProfile;
  setProfile: React.Dispatch<React.SetStateAction<CoupleProfile>>;
  status: string;
  result: CoupleResult;
  progressDegrees: number;
  permissionLabel: string;
  onImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
    key: ProfileImageKey,
  ) => Promise<void>;
  enableNotifications: () => Promise<void>;
  sendTestNotification: () => Promise<void>;
  resetProfile: () => void;
};

export function useCoupleState(dictionary: CoupleDictionary): UseCoupleStateResult {
  const [profile, setProfile] = useState<CoupleProfile>(() => {
    if (typeof window === "undefined") {
      return defaultProfile;
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return defaultProfile;
      }

      const parsed = JSON.parse(saved) as Partial<CoupleProfile>;
      return { ...defaultProfile, ...parsed };
    } catch {
      return defaultProfile;
    }
  });
  const [now, setNow] = useState<Date>(new Date());
  const [status, setStatus] = useState(dictionary.status.ready);
  const [notificationPermission, setNotificationPermission] = useState<PermissionState>("default");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);

  const applyAppBadge = async (count: number) => {
    if (typeof navigator === "undefined") {
      return;
    }

    const badgeNavigator = navigator as BadgeNavigator;

    if (!badgeNavigator.setAppBadge || !badgeNavigator.clearAppBadge) {
      return;
    }

    try {
      if (count > 0) {
        await badgeNavigator.setAppBadge(count);
      } else {
        await badgeNavigator.clearAppBadge();
      }
    } catch {
      // Keep silent: badge support differs by platform/browser.
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    } else {
      setNotificationPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [profile]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 60 * 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      setStatus(dictionary.status.serviceWorkerUnsupported);
      return;
    }

    const register = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
      } catch {
        setStatus(dictionary.status.serviceWorkerFailed);
      }
    };

    void register();
  }, [dictionary.status.serviceWorkerFailed, dictionary.status.serviceWorkerUnsupported]);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      return;
    }

    const loadSubscription = async () => {
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();

      if (existing) {
        setSubscription(existing);
      }
    };

    void loadSubscription();
  }, []);

  const result = useMemo<CoupleResult>(() => {
    const parsedTarget = parseInputDate(profile.startDate);

    if (!parsedTarget) {
      return { days: 0, error: dictionary.status.invalidDate };
    }

    const todayStart = startOfDay(now);
    const targetStart = startOfDay(parsedTarget);

    if (targetStart.getTime() > todayStart.getTime()) {
      return { days: 0, error: dictionary.status.futureDate };
    }

    const days = Math.floor((todayStart.getTime() - targetStart.getTime()) / MS_PER_DAY);

    return { days, error: "" };
  }, [dictionary.status.futureDate, dictionary.status.invalidDate, now, profile.startDate]);

  const progressDegrees = useMemo(() => {
    const normalized = ((result.days % 100) + 100) % 100;
    return (normalized / 100) * 360;
  }, [result.days]);

  useEffect(() => {
    if (result.error) {
      void applyAppBadge(0);
      return;
    }

    if (notificationPermission === "granted") {
      void applyAppBadge(result.days);
    }
  }, [notificationPermission, result.days, result.error]);

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      setStatus(dictionary.status.notificationUnsupported);
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);

    if (permission !== "granted") {
      setStatus(dictionary.status.permissionDenied);
      return;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus(dictionary.status.pushUnsupported);
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const vapidResponse = await fetch("/api/push/vapid");

      if (!vapidResponse.ok) {
        throw new Error(dictionary.status.vapidFailed);
      }

      const { publicKey } = (await vapidResponse.json()) as { publicKey: string };
      const existing = await registration.pushManager.getSubscription();

      if (existing) {
        setSubscription(existing);
        setStatus(dictionary.status.notificationsEnabled);
        return;
      }

      const nextSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      setSubscription(nextSubscription);
      setStatus(dictionary.status.notificationsEnabled);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : dictionary.status.notificationUnsupported);
    }
  };

  const sendTestNotification = async () => {
    if (!subscription) {
      setStatus(dictionary.status.enableFirst);
      return;
    }

    try {
      const response = await fetch("/api/push/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subscription,
          daysElapsed: result.days,
          badgeCount: result.days,
          targetDate: profile.startDate,
        }),
      });

      if (!response.ok) {
        const errorBody = (await response.json()) as { detail?: string };
        throw new Error(errorBody.detail ?? dictionary.status.sendTestFailed);
      }

      setStatus(dictionary.status.sendTestSuccess);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : dictionary.status.sendTestFailed);
    }
  };

  const onImageUpload = async (event: ChangeEvent<HTMLInputElement>, key: ProfileImageKey) => {
    const file = event.target.files?.[0];

    if (!file || !file.type.startsWith("image/")) {
      setStatus(dictionary.status.imageFileOnly);
      return;
    }

    try {
      const dataUrl = await fileToOptimizedDataUrl(file, {
        maxSize: key === "backgroundImage" ? 1280 : 512,
        quality: 0.84,
      });
      setProfile((prev) => ({ ...prev, [key]: dataUrl }));
      setStatus(dictionary.status.imageUpdated);
    } catch {
      setStatus(dictionary.status.imageUpdateFailed);
    }
  };

  const resetProfile = () => {
    setProfile(defaultProfile);
    setStatus(dictionary.status.themeReset);
  };

  const permissionLabel =
    notificationPermission === "granted"
      ? dictionary.permission.granted
      : notificationPermission === "denied"
        ? dictionary.permission.denied
        : notificationPermission === "default"
          ? dictionary.permission.default
          : dictionary.permission.unsupported;

  return {
    profile,
    setProfile,
    status,
    result,
    progressDegrees,
    permissionLabel,
    onImageUpload,
    enableNotifications,
    sendTestNotification,
    resetProfile,
  };
}
