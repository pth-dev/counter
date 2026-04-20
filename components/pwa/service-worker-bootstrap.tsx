"use client";

import { useEffect } from "react";

import {
  SW_REGISTER_FAILED_EVENT,
  SW_UNSUPPORTED_EVENT,
  SW_UPDATE_READY_EVENT,
} from "@/lib/pwa/service-worker-events";

function emitWindowEvent(name: string) {
  window.dispatchEvent(new Event(name));
}

export function ServiceWorkerBootstrap() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      emitWindowEvent(SW_UNSUPPORTED_EVENT);
      return;
    }

    const notifyUpdateReady = () => {
      if (navigator.serviceWorker.controller) {
        emitWindowEvent(SW_UPDATE_READY_EVENT);
      }
    };

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js");

        if (registration.waiting) {
          notifyUpdateReady();
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;

          if (!installing) {
            return;
          }

          installing.addEventListener("statechange", () => {
            if (installing.state === "installed") {
              notifyUpdateReady();
            }
          });
        });
      } catch {
        emitWindowEvent(SW_REGISTER_FAILED_EVENT);
      }
    };

    void registerServiceWorker();
  }, []);

  return null;
}