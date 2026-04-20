"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { CoupleDictionary } from "@/features/couple/model/types";

type OrientationLikeEvent = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

type UseCoupleNativeApisArgs = {
  dictionary: CoupleDictionary;
  days: number;
  hasError: boolean;
  startDate: string;
  today: string;
  onStatusChange: (value: string) => void;
};

export type UseCoupleNativeApisResult = {
  cameraActive: boolean;
  microphoneActive: boolean;
  locationSummary: string;
  orientationSummary: string;
  shareProgress: () => Promise<void>;
  copyProgress: () => Promise<void>;
  triggerHaptic: () => void;
  enableCamera: () => Promise<void>;
  disableCamera: () => void;
  enableMicrophone: () => Promise<void>;
  disableMicrophone: () => void;
  requestLocation: () => void;
  clearLocation: () => void;
  startOrientation: () => Promise<void>;
  stopOrientation: () => void;
};

function stopStream(stream: MediaStream | null) {
  if (!stream) {
    return;
  }

  stream.getTracks().forEach((track) => {
    track.stop();
  });
}

function formatOrientationValue(value: number | null) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "--";
  }

  return value.toFixed(0);
}

export function useCoupleNativeApis({
  dictionary,
  days,
  hasError,
  startDate,
  today,
  onStatusChange,
}: UseCoupleNativeApisArgs): UseCoupleNativeApisResult {
  const [cameraActive, setCameraActive] = useState(false);
  const [microphoneActive, setMicrophoneActive] = useState(false);
  const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [orientationSnapshot, setOrientationSnapshot] = useState<{
    alpha: number | null;
    beta: number | null;
    gamma: number | null;
  } | null>(null);

  const cameraStreamRef = useRef<MediaStream | null>(null);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const orientationListenerRef = useRef<((event: DeviceOrientationEvent) => void) | null>(null);

  useEffect(() => {
    return () => {
      stopStream(cameraStreamRef.current);
      stopStream(microphoneStreamRef.current);

      if (orientationListenerRef.current) {
        window.removeEventListener("deviceorientation", orientationListenerRef.current);
      }
    };
  }, []);

  const shareText = useMemo(() => {
    if (hasError) {
      return dictionary.counter.invalidLabel;
    }

    const rangeText = dictionary.counter.fromTo
      .replace("{start}", startDate)
      .replace("{end}", today);

    return `${days} ${dictionary.counter.dayUnit} ${dictionary.counter.relationshipLabel}. ${rangeText}`;
  }, [
    days,
    dictionary.counter.dayUnit,
    dictionary.counter.fromTo,
    dictionary.counter.invalidLabel,
    dictionary.counter.relationshipLabel,
    hasError,
    startDate,
    today,
  ]);

  const shareProgress = useCallback(async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      onStatusChange(dictionary.status.shareUnsupported);
      return;
    }

    try {
      await navigator.share({
        title: dictionary.meta.title,
        text: shareText,
        url: window.location.href,
      });
      onStatusChange(dictionary.status.shareSuccess);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        onStatusChange(dictionary.status.shareDismissed);
        return;
      }

      onStatusChange(dictionary.status.shareFailed);
    }
  }, [
    dictionary.meta.title,
    dictionary.status.shareDismissed,
    dictionary.status.shareFailed,
    dictionary.status.shareSuccess,
    dictionary.status.shareUnsupported,
    onStatusChange,
    shareText,
  ]);

  const copyProgress = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      onStatusChange(dictionary.status.clipboardUnsupported);
      return;
    }

    try {
      await navigator.clipboard.writeText(shareText);
      onStatusChange(dictionary.status.clipboardSuccess);
    } catch {
      onStatusChange(dictionary.status.clipboardFailed);
    }
  }, [
    dictionary.status.clipboardFailed,
    dictionary.status.clipboardSuccess,
    dictionary.status.clipboardUnsupported,
    onStatusChange,
    shareText,
  ]);

  const triggerHaptic = useCallback(() => {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
      onStatusChange(dictionary.status.hapticUnsupported);
      return;
    }

    navigator.vibrate([12, 24, 12]);
    onStatusChange(dictionary.status.hapticDone);
  }, [dictionary.status.hapticDone, dictionary.status.hapticUnsupported, onStatusChange]);

  const enableCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      onStatusChange(dictionary.status.mediaUnsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });

      stopStream(cameraStreamRef.current);
      cameraStreamRef.current = stream;
      setCameraActive(true);
      onStatusChange(dictionary.status.cameraEnabled);
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        onStatusChange(dictionary.status.cameraPermissionDenied);
        return;
      }

      onStatusChange(dictionary.status.cameraEnableFailed);
    }
  }, [
    dictionary.status.cameraEnableFailed,
    dictionary.status.cameraEnabled,
    dictionary.status.cameraPermissionDenied,
    dictionary.status.mediaUnsupported,
    onStatusChange,
  ]);

  const disableCamera = useCallback(() => {
    stopStream(cameraStreamRef.current);
    cameraStreamRef.current = null;
    setCameraActive(false);
    onStatusChange(dictionary.status.cameraDisabled);
  }, [dictionary.status.cameraDisabled, onStatusChange]);

  const enableMicrophone = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      onStatusChange(dictionary.status.mediaUnsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });

      stopStream(microphoneStreamRef.current);
      microphoneStreamRef.current = stream;
      setMicrophoneActive(true);
      onStatusChange(dictionary.status.microphoneEnabled);
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        onStatusChange(dictionary.status.microphonePermissionDenied);
        return;
      }

      onStatusChange(dictionary.status.microphoneEnableFailed);
    }
  }, [
    dictionary.status.mediaUnsupported,
    dictionary.status.microphoneEnableFailed,
    dictionary.status.microphoneEnabled,
    dictionary.status.microphonePermissionDenied,
    onStatusChange,
  ]);

  const disableMicrophone = useCallback(() => {
    stopStream(microphoneStreamRef.current);
    microphoneStreamRef.current = null;
    setMicrophoneActive(false);
    onStatusChange(dictionary.status.microphoneDisabled);
  }, [dictionary.status.microphoneDisabled, onStatusChange]);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      onStatusChange(dictionary.status.geolocationUnsupported);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        onStatusChange(dictionary.status.geolocationSuccess);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          onStatusChange(dictionary.status.geolocationDenied);
          return;
        }

        onStatusChange(dictionary.status.geolocationFailed);
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 60_000,
      },
    );
  }, [
    dictionary.status.geolocationDenied,
    dictionary.status.geolocationFailed,
    dictionary.status.geolocationSuccess,
    dictionary.status.geolocationUnsupported,
    onStatusChange,
  ]);

  const clearLocation = useCallback(() => {
    setLocationCoords(null);
    onStatusChange(dictionary.status.geolocationCleared);
  }, [dictionary.status.geolocationCleared, onStatusChange]);

  const startOrientation = useCallback(async () => {
    if (typeof window === "undefined") {
      return;
    }

    const orientationConstructor = window.DeviceOrientationEvent as OrientationLikeEvent | undefined;

    if (!orientationConstructor) {
      onStatusChange(dictionary.status.orientationUnsupported);
      return;
    }

    try {
      if (typeof orientationConstructor.requestPermission === "function") {
        const permission = await orientationConstructor.requestPermission();

        if (permission !== "granted") {
          onStatusChange(dictionary.status.orientationPermissionDenied);
          return;
        }
      }

      if (orientationListenerRef.current) {
        window.removeEventListener("deviceorientation", orientationListenerRef.current);
      }

      const listener = (event: DeviceOrientationEvent) => {
        setOrientationSnapshot({
          alpha: event.alpha,
          beta: event.beta,
          gamma: event.gamma,
        });
      };

      orientationListenerRef.current = listener;
      window.addEventListener("deviceorientation", listener);
      onStatusChange(dictionary.status.orientationStarted);
    } catch {
      onStatusChange(dictionary.status.orientationFailed);
    }
  }, [
    dictionary.status.orientationFailed,
    dictionary.status.orientationPermissionDenied,
    dictionary.status.orientationStarted,
    dictionary.status.orientationUnsupported,
    onStatusChange,
  ]);

  const stopOrientation = useCallback(() => {
    if (orientationListenerRef.current) {
      window.removeEventListener("deviceorientation", orientationListenerRef.current);
      orientationListenerRef.current = null;
    }

    onStatusChange(dictionary.status.orientationStopped);
  }, [dictionary.status.orientationStopped, onStatusChange]);

  const locationSummary = useMemo(() => {
    if (!locationCoords) {
      return dictionary.labels.notSet;
    }

    return `${locationCoords.lat.toFixed(4)}, ${locationCoords.lng.toFixed(4)}`;
  }, [dictionary.labels.notSet, locationCoords]);

  const orientationSummary = useMemo(() => {
    if (!orientationSnapshot) {
      return dictionary.labels.notSet;
    }

    return `α ${formatOrientationValue(orientationSnapshot.alpha)}° · β ${formatOrientationValue(
      orientationSnapshot.beta,
    )}° · γ ${formatOrientationValue(orientationSnapshot.gamma)}°`;
  }, [dictionary.labels.notSet, orientationSnapshot]);

  return {
    cameraActive,
    microphoneActive,
    locationSummary,
    orientationSummary,
    shareProgress,
    copyProgress,
    triggerHaptic,
    enableCamera,
    disableCamera,
    enableMicrophone,
    disableMicrophone,
    requestLocation,
    clearLocation,
    startOrientation,
    stopOrientation,
  };
}