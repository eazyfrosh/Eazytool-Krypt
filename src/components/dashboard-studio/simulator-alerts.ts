"use client";

import { createContext, useContext } from "react";

export const SimulatorAlerts = createContext<{
  notify: (title: string, detail: string) => void;
  openSettings: () => void;
} | null>(null);

export function useSimulatorAlerts() {
  return useContext(SimulatorAlerts);
}

export async function showSimulatorAlert(appId: string, appName: string, title: string, detail: string) {
  if (!("Notification" in window) || Notification.permission !== "granted" ||
      !("serviceWorker" in navigator)) return false;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const registration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 3500); }),
    ]);
    const launchUrl = new URL("/apps/" + appId, window.location.origin);
    if (!registration?.active || registration.scope.replace(/\/$/, "") !== launchUrl.href) return false;
    await registration.showNotification(appName + " · " + title, {
      body: detail + " · Simulation",
      icon: launchUrl.href + "/192.png",
      data: { openSimulator: true },
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
