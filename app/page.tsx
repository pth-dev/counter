"use client";

import Image from "next/image";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { BookOpen, Camera, Settings, Sparkles } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const STORAGE_KEY = "couple-profile-v1";
const MS_PER_DAY = 1000 * 60 * 60 * 24;

type CoupleProfile = {
  startDate: string;
  leftName: string;
  rightName: string;
  leftAvatar: string;
  rightAvatar: string;
  backgroundImage: string;
};

type BadgeNavigator = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

const defaultProfile: CoupleProfile = {
  startDate: getTodayInputValue(),
  leftName: "híu",
  rightName: "Chíp",
  leftAvatar: "/avatar-left-default.svg",
  rightAvatar: "/avatar-right-default.svg",
  backgroundImage: "/couple-bg-default.svg",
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

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read selected image."));
    reader.readAsDataURL(file);
  });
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
  const [profile, setProfile] = useState<CoupleProfile>(defaultProfile);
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
      try {
        const parsed = JSON.parse(saved) as Partial<CoupleProfile>;
        setProfile((prev) => ({ ...prev, ...parsed }));
      } catch {
        setStatus("Saved data is invalid. Using defaults.");
      }
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    } else {
      setNotificationPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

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
    const parsedTarget = parseInputDate(profile.startDate);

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
  }, [now, profile.startDate]);

  const progressDegrees = useMemo(() => {
    const normalized = ((result.days % 100) + 100) % 100;
    return (normalized / 100) * 360;
  }, [result.days]);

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
          targetDate: profile.startDate,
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

  const onImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    key: "backgroundImage" | "leftAvatar" | "rightAvatar",
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setStatus("Please upload an image file.");
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setProfile((prev) => ({ ...prev, [key]: dataUrl }));
      setStatus("Image updated.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not update image.");
    }
  };

  const resetProfile = () => {
    setProfile(defaultProfile);
    setStatus("Theme reset to defaults.");
  };

  const leftInitial = profile.leftName.trim().charAt(0).toUpperCase() || "A";
  const rightInitial = profile.rightName.trim().charAt(0).toUpperCase() || "B";

  return (
    <div className="relative min-h-dvh overflow-hidden text-white">
      <div className="absolute inset-0">
        <Image
          src={profile.backgroundImage}
          alt="Couple background"
          fill
          priority
          className="couple-bg animate-fade-in object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(16,25,55,0.38)_0%,rgba(33,44,96,0.24)_40%,rgba(255,255,255,0.24)_75%,rgba(255,255,255,0.9)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(14px,env(safe-area-inset-top))]">
        <header className="flex items-center justify-between text-white/90">
          <p className="text-sm font-medium">{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
          <div className="flex items-center gap-2">
            <Button size="icon-sm" variant="ghost" className="rounded-full bg-white/15 text-white hover:bg-white/25">
              <BookOpen className="size-4" />
            </Button>
            <Button size="icon-sm" variant="ghost" className="rounded-full bg-white/15 text-white hover:bg-white/25">
              <Camera className="size-4" />
            </Button>
            <Sheet>
              <SheetTrigger render={<Button size="icon-sm" variant="ghost" className="rounded-full bg-white/15 text-white hover:bg-white/25" />}>
                <Settings className="size-4" />
              </SheetTrigger>
              <SheetContent side="right" className="w-[90vw] max-w-sm overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Couple Settings</SheetTitle>
                  <SheetDescription>Customize names, anniversary date, and images for your mobile home screen.</SheetDescription>
                </SheetHeader>
                <div className="space-y-5 px-4 pb-6">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={profile.startDate}
                      max={getTodayInputValue()}
                      onChange={(event) => setProfile((prev) => ({ ...prev, startDate: event.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="leftName">Left name</Label>
                    <Input
                      id="leftName"
                      value={profile.leftName}
                      onChange={(event) => setProfile((prev) => ({ ...prev, leftName: event.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rightName">Right name</Label>
                    <Input
                      id="rightName"
                      value={profile.rightName}
                      onChange={(event) => setProfile((prev) => ({ ...prev, rightName: event.target.value }))}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label htmlFor="backgroundImage">Background image</Label>
                    <Input id="backgroundImage" type="file" accept="image/*" onChange={(event) => void onImageUpload(event, "backgroundImage")} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="leftAvatar">Left avatar</Label>
                    <Input id="leftAvatar" type="file" accept="image/*" onChange={(event) => void onImageUpload(event, "leftAvatar")} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rightAvatar">Right avatar</Label>
                    <Input id="rightAvatar" type="file" accept="image/*" onChange={(event) => void onImageUpload(event, "rightAvatar")} />
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Button type="button" className="w-full" onClick={enableNotifications}>
                      Enable icon badge + notifications
                    </Button>
                    <Button type="button" variant="outline" className="w-full" onClick={sendTestNotification}>
                      Send test reminder
                    </Button>
                    <Button type="button" variant="ghost" className="w-full" onClick={resetProfile}>
                      Reset defaults
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="relative mt-10 flex flex-1 flex-col">
          <section className="mx-auto w-full max-w-[310px] animate-scale-in">
            <div
              className="relative mx-auto h-[300px] w-[300px] rounded-full p-[6px]"
              style={{
                background: `conic-gradient(#ef7ad9 ${progressDegrees}deg, rgba(255,255,255,0.4) ${progressDegrees}deg 360deg)`,
              }}
            >
              <div className="counter-core relative flex h-full w-full flex-col items-center justify-center rounded-full bg-white text-[#40515b] shadow-[0_20px_60px_-30px_rgba(14,19,38,0.8)]">
                <p className="text-[32px] text-[#dd7fce]">{result.error ? "Chưa hợp lệ" : "đang yêu"}</p>
                <p className="counter-number text-[84px] font-bold leading-none">{result.error ? "--" : result.days}</p>
                <p className="text-[48px] leading-none text-[#8d61df]">ngày</p>
              </div>
            </div>
          </section>

          <section className="mt-auto rounded-t-[44px] bg-white/95 px-6 pb-8 pt-16 text-[#363c4a] shadow-[0_-24px_40px_-30px_rgba(12,22,59,0.7)] backdrop-blur-xl">
            <div className="-mt-28 flex items-end justify-between">
              <div className="text-center">
                <Avatar className="mx-auto size-28 border-4 border-white shadow-xl">
                  <AvatarImage src={profile.leftAvatar} alt={profile.leftName} />
                  <AvatarFallback>{leftInitial}</AvatarFallback>
                </Avatar>
                <p className="mt-3 text-4xl font-medium tracking-tight">{profile.leftName || "Left"}</p>
              </div>
              <div className="pb-4 text-center text-6xl text-red-500">❤</div>
              <div className="text-center">
                <Avatar className="mx-auto size-28 border-4 border-white shadow-xl">
                  <AvatarImage src={profile.rightAvatar} alt={profile.rightName} />
                  <AvatarFallback>{rightInitial}</AvatarFallback>
                </Avatar>
                <p className="mt-3 text-4xl font-medium tracking-tight">{profile.rightName || "Right"}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#f7f3ff] px-4 py-2 text-sm text-[#7850c6]">
              <Sparkles className="size-4" />
              <span>From {profile.startDate} to {getTodayInputValue()}</span>
            </div>

            <p className="mt-3 text-center text-xs text-[#6d7482]">
              Permission: {notificationPermission} | Badge target: {result.error ? 0 : result.days}
            </p>
            <p className="mt-1 text-center text-xs text-[#8f5aa6]">{status}</p>
          </section>
        </main>
      </div>
    </div>
  );
}
