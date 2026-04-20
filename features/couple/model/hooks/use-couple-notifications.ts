"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { urlBase64ToUint8Array } from "@/features/couple/lib/utils";
import type { CoupleDictionary, PermissionState } from "@/features/couple/model/types";
import {
  SW_REGISTER_FAILED_EVENT,
  SW_UNSUPPORTED_EVENT,
  SW_UPDATE_READY_EVENT,
} from "@/lib/pwa/service-worker-events";

type BadgeNavigator = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

type UseCoupleNotificationsArgs = {
  dictionary: CoupleDictionary;
  days: number;
  hasError: boolean;
  targetDate: string;
  onStatusChange: (value: string) => void;
};

export type UseCoupleNotificationsResult = {
  permissionLabel: string;
  enableNotifications: () => Promise<void>;
  sendTestNotification: () => Promise<void>;
  disableNotifications: () => Promise<void>;
};

export function useCoupleNotifications({
  dictionary,
  days,
  hasError,
  targetDate,
  onStatusChange,
}: UseCoupleNotificationsArgs): UseCoupleNotificationsResult {
  const [notificationPermission, setNotificationPermission] = useState<PermissionState>("default");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);

  const applyAppBadge = useCallback(async (count: number) => {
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
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
      return;
    }

    setNotificationPermission("unsupported");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (!("serviceWorker" in navigator)) {
      onStatusChange(dictionary.status.serviceWorkerUnsupported);
      return;
    }

    const handleUnsupported = () => {
      onStatusChange(dictionary.status.serviceWorkerUnsupported);
    };
    const handleRegisterFailed = () => {
      onStatusChange(dictionary.status.serviceWorkerFailed);
    };
    const handleUpdateReady = () => {
      onStatusChange(dictionary.status.serviceWorkerUpdated);
    };

    window.addEventListener(SW_UNSUPPORTED_EVENT, handleUnsupported);
    window.addEventListener(SW_REGISTER_FAILED_EVENT, handleRegisterFailed);
    window.addEventListener(SW_UPDATE_READY_EVENT, handleUpdateReady);

    return () => {
      window.removeEventListener(SW_UNSUPPORTED_EVENT, handleUnsupported);
      window.removeEventListener(SW_REGISTER_FAILED_EVENT, handleRegisterFailed);
      window.removeEventListener(SW_UPDATE_READY_EVENT, handleUpdateReady);
    };
  }, [
    dictionary.status.serviceWorkerFailed,
    dictionary.status.serviceWorkerUnsupported,
    dictionary.status.serviceWorkerUpdated,
    onStatusChange,
  ]);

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

  useEffect(() => {
    if (hasError) {
      void applyAppBadge(0);
      return;
    }

    if (notificationPermission === "granted") {
      void applyAppBadge(days);
    }
  }, [applyAppBadge, days, hasError, notificationPermission]);

  const enableNotifications = useCallback(async () => {
    if (!("Notification" in window)) {
      onStatusChange(dictionary.status.notificationUnsupported);
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);

    if (permission !== "granted") {
      onStatusChange(dictionary.status.permissionDenied);
      return;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      onStatusChange(dictionary.status.pushUnsupported);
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
        onStatusChange(dictionary.status.notificationsEnabled);
        return;
      }

      const nextSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      setSubscription(nextSubscription);
      onStatusChange(dictionary.status.notificationsEnabled);
    } catch (error) {
      onStatusChange(error instanceof Error ? error.message : dictionary.status.notificationUnsupported);
    }
  }, [
    dictionary.status.notificationUnsupported,
    dictionary.status.notificationsEnabled,
    dictionary.status.permissionDenied,
    dictionary.status.pushUnsupported,
    dictionary.status.vapidFailed,
    onStatusChange,
  ]);

  const sendTestNotification = useCallback(async () => {
    if (!subscription) {
      onStatusChange(dictionary.status.enableFirst);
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
          daysElapsed: days,
          badgeCount: days,
          targetDate,
        }),
      });

      if (!response.ok) {
        let detail = dictionary.status.sendTestFailed;

        try {
          const errorBody = (await response.json()) as { detail?: string };
          detail = errorBody.detail ?? detail;
        } catch {
          // Keep fallback detail when response body is not JSON.
        }

        throw new Error(detail);
      }

      onStatusChange(dictionary.status.sendTestSuccess);
    } catch (error) {
      onStatusChange(error instanceof Error ? error.message : dictionary.status.sendTestFailed);
    }
  }, [
    days,
    dictionary.status.enableFirst,
    dictionary.status.sendTestFailed,
    dictionary.status.sendTestSuccess,
    onStatusChange,
    subscription,
    targetDate,
  ]);

  const disableNotifications = useCallback(async () => {
    if (!subscription) {
      onStatusChange(dictionary.status.noNotificationSubscription);
      return;
    }

    try {
      const isUnsubscribed = await subscription.unsubscribe();

      if (!isUnsubscribed) {
        throw new Error(dictionary.status.notificationDisableFailed);
      }

      setSubscription(null);
      void applyAppBadge(0);
      onStatusChange(dictionary.status.notificationsDisabled);
    } catch {
      onStatusChange(dictionary.status.notificationDisableFailed);
    }
  }, [
    applyAppBadge,
    dictionary.status.noNotificationSubscription,
    dictionary.status.notificationDisableFailed,
    dictionary.status.notificationsDisabled,
    onStatusChange,
    subscription,
  ]);

  const permissionLabel = useMemo(() => {
    if (notificationPermission === "granted") {
      return dictionary.permission.granted;
    }

    if (notificationPermission === "denied") {
      return dictionary.permission.denied;
    }

    if (notificationPermission === "default") {
      return dictionary.permission.default;
    }

    return dictionary.permission.unsupported;
  }, [
    dictionary.permission.default,
    dictionary.permission.denied,
    dictionary.permission.granted,
    dictionary.permission.unsupported,
    notificationPermission,
  ]);

  return {
    permissionLabel,
    enableNotifications,
    sendTestNotification,
    disableNotifications,
  };
}
