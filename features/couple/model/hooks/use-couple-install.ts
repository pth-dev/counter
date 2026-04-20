"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

type UseCoupleInstallArgs = {
  installPromptUnsupportedLabel: string;
  installAcceptedLabel: string;
  installDismissedLabel: string;
  appReloadingLabel: string;
  onStatusChange: (value: string) => void;
};

export type UseCoupleInstallResult = {
  canInstall: boolean;
  showIosInstallHint: boolean;
  promptInstall: () => Promise<void>;
  reloadApp: () => void;
};

type StandaloneNavigator = Navigator & {
  standalone?: boolean;
};

function isStandaloneMode() {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((window.navigator as StandaloneNavigator).standalone)
  );
}

function isIosSafari() {
  if (typeof window === "undefined") {
    return false;
  }

  const userAgent = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(userAgent);
  const isSafari = /safari/.test(userAgent) && !/crios|fxios|edgios|chrome|android/.test(userAgent);

  return isIOS && isSafari;
}

export function useCoupleInstall({
  installPromptUnsupportedLabel,
  installAcceptedLabel,
  installDismissedLabel,
  appReloadingLabel,
  onStatusChange,
}: UseCoupleInstallArgs): UseCoupleInstallResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setIsInstalled(isStandaloneMode());

    const mediaQuery = window.matchMedia("(display-mode: standalone)");

    const onDisplayModeChange = () => {
      setIsInstalled(isStandaloneMode());
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    mediaQuery.addEventListener("change", onDisplayModeChange);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      mediaQuery.removeEventListener("change", onDisplayModeChange);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) {
      onStatusChange(installPromptUnsupportedLabel);
      return;
    }

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === "accepted") {
        onStatusChange(installAcceptedLabel);
      } else {
        onStatusChange(installDismissedLabel);
      }
    } catch {
      onStatusChange(installPromptUnsupportedLabel);
    } finally {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt, installAcceptedLabel, installDismissedLabel, installPromptUnsupportedLabel, onStatusChange]);

  const reloadApp = useCallback(() => {
    onStatusChange(appReloadingLabel);
    window.location.reload();
  }, [appReloadingLabel, onStatusChange]);

  const canInstall = Boolean(deferredPrompt) && !isInstalled;

  const showIosInstallHint = useMemo(() => {
    if (isInstalled || deferredPrompt) {
      return false;
    }

    return isIosSafari();
  }, [deferredPrompt, isInstalled]);

  return {
    canInstall,
    showIosInstallHint,
    promptInstall,
    reloadApp,
  };
}