"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "day-counter-target-date";
const MS_PER_DAY = 1000 * 60 * 60 * 24;

type BadgeNavigator = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

function getTodayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseInputDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

export default function Home() {
  const [targetDate, setTargetDate] = useState(getTodayInputValue());
  const [now, setNow] = useState<Date>(new Date());
  const [status, setStatus] = useState("Ready");
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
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
      // Ignore badge errors because support differs by browser/platform state.
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setTargetDate(saved);
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    } else {
      setNotificationPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, targetDate);
  }, [targetDate]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 60 * 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      setStatus("Service worker is not supported in this browser.");
      return;
    }

    const register = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
      } catch {
        setStatus("Could not register service worker.");
      }
    };

    void register();
  }, []);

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

  const result = useMemo(() => {
    const parsedTarget = parseInputDate(targetDate);

    if (!parsedTarget) {
      return { days: 0, error: "Invalid date format." };
    }

    const todayStart = startOfDay(now);
    const targetStart = startOfDay(parsedTarget);

    if (targetStart.getTime() > todayStart.getTime()) {
      return { days: 0, error: "Selected date must be today or earlier." };
    }

    const days = Math.floor((todayStart.getTime() - targetStart.getTime()) / MS_PER_DAY);
    return { days, error: "" };
  }, [now, targetDate]);

  useEffect(() => {
    if (result.error) {
      void applyAppBadge(0);
      return;
    }

    // iOS and other platforms may require notification permission for icon badge display.
    if (notificationPermission === "granted") {
      void applyAppBadge(result.days);
    }
  }, [notificationPermission, result.days, result.error]);

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      setStatus("Notifications are not supported in this browser.");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);

    if (permission !== "granted") {
      setStatus("Notification permission was not granted.");
      return;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("Push notifications are not supported in this browser.");
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const vapidResponse = await fetch("/api/push/vapid");

      if (!vapidResponse.ok) {
        throw new Error("Failed to fetch VAPID key.");
      }

      const { publicKey } = (await vapidResponse.json()) as { publicKey: string };
      const existing = await registration.pushManager.getSubscription();

      if (existing) {
        setSubscription(existing);
        setStatus("Notifications are enabled.");
        return;
      }

      const nextSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      setSubscription(nextSubscription);
      setStatus("Notifications are enabled.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not enable notifications.");
    }
  };

  const sendTestNotification = async () => {
    if (!subscription) {
      setStatus("Enable notifications first.");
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
          targetDate,
        }),
      });

      if (!response.ok) {
        const errorBody = (await response.json()) as { detail?: string };
        throw new Error(errorBody.detail ?? "Could not send test notification.");
      }

      setStatus("Test push notification sent.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send test notification.");
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (result.error) {
      setStatus(result.error);
      return;
    }

    setStatus("Date saved.");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#f6ead3_0%,_#efe2c7_35%,_#d7b98d_100%)] text-[#1b1308] font-[family-name:var(--font-geist-sans)]">
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-6 py-14 sm:px-10">
        <section className="rounded-3xl border border-[#7a1d1d]/30 bg-[#fff8ee]/85 p-6 shadow-[0_25px_60px_-20px_rgba(80,25,10,0.55)] backdrop-blur sm:p-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#7a1d1d]">Progress Tracker PWA</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl">Count the days that shaped your journey.</h1>
          <p className="mt-4 max-w-2xl text-sm text-[#3f2d1e] sm:text-base">
            Pick a starting date and the app keeps your day count up to date. When badge APIs are supported, the red number on the installed app icon matches your elapsed day count.
          </p>

          <form className="mt-8 grid gap-4 sm:grid-cols-[1fr_auto]" onSubmit={onSubmit}>
            <label className="flex flex-col gap-2 text-sm font-medium text-[#4a2b18]" htmlFor="target-date">
              Start date
              <input
                id="target-date"
                type="date"
                value={targetDate}
                max={getTodayInputValue()}
                onChange={(event) => setTargetDate(event.target.value)}
                className="rounded-xl border border-[#7a1d1d]/35 bg-white px-4 py-3 text-base outline-none transition focus:border-[#7a1d1d] focus:ring-2 focus:ring-[#7a1d1d]/30"
                required
              />
            </label>
            <button
              type="submit"
              className="rounded-xl bg-[#7a1d1d] px-5 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#fff8ee] transition hover:bg-[#5f1515]"
            >
              Save Date
            </button>
          </form>

          <article className="mt-8 rounded-2xl border border-[#7a1d1d]/25 bg-white/70 p-5">
            <p className="text-sm uppercase tracking-[0.14em] text-[#7a1d1d]">Days Elapsed</p>
            <p className="mt-2 text-5xl font-bold text-[#4d1111] sm:text-6xl">{result.error ? "--" : result.days}</p>
            <p className="mt-2 text-sm text-[#4a2b18]">From {targetDate} to {getTodayInputValue()}</p>
            {result.error ? <p className="mt-3 text-sm text-[#a11313]">{result.error}</p> : null}
          </article>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={enableNotifications}
              className="rounded-xl border border-[#7a1d1d]/40 bg-[#fff8ee] px-4 py-3 text-sm font-semibold text-[#5f1515] transition hover:bg-[#f7ebdb]"
            >
              Enable Outside-App Notifications
            </button>
            <button
              type="button"
              onClick={sendTestNotification}
              className="rounded-xl border border-[#7a1d1d]/40 bg-[#fff8ee] px-4 py-3 text-sm font-semibold text-[#5f1515] transition hover:bg-[#f7ebdb]"
            >
              Send Test Reminder
            </button>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-[#7a1d1d]/35 bg-[#fff8ee]/60 px-4 py-3 text-sm text-[#4a2b18]">
            <p>
              Notification permission: <strong>{notificationPermission}</strong>
            </p>
            <p>
              Subscription: <strong>{subscription ? "active" : "inactive"}</strong>
            </p>
            <p>
              Icon badge target: <strong>{result.error ? "0" : result.days}</strong>
            </p>
            <p className="mt-2 text-[#5f1515]">Status: {status}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
