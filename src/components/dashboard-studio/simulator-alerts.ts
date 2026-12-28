"use client";

import { createContext, useContext } from "react";

export const SimulatorAlerts = createContext<{
  notify: (title: string, detail: string) => void;
  openSettings: () => void;
} | null>(null);

export function useSimulatorAlerts() {
  return useContext(SimulatorAlerts);
}

export function registerSimulatorWorker(appId: string) {
  return navigator.serviceWorker.register("/simulator-sw.js", { scope: "/apps/" + appId });
}

async function activeSimulatorWorker(appId: string) {
  const scope = new URL("/apps/" + appId, window.location.origin).href;
  const current = await navigator.serviceWorker.getRegistration(scope);
  const registration = current?.scope === scope ? current : await registerSimulatorWorker(appId);
  if (registration.active?.state === "activated") return registration;

  const worker = registration.installing ?? registration.waiting ?? registration.active;
  if (!worker) return null;
  return new Promise<ServiceWorkerRegistration | null>(resolve => {
    const timeout = setTimeout(() => finish(null), 10000);
    function finish(result: ServiceWorkerRegistration | null) {
      clearTimeout(timeout);
      worker?.removeEventListener("statechange", onStateChange);
      resolve(result);
    }
    function onStateChange() {
      if (worker?.state === "activated") finish(registration);
      else if (worker?.state === "redundant") finish(null);
    }
    worker.addEventListener("statechange", onStateChange);
    onStateChange();
  });
}

export async function showSimulatorAlert(appId: string, appName: string, title: string, detail: string) {
  if (!("Notification" in window) || Notification.permission !== "granted" ||
      !("serviceWorker" in navigator)) return "permission";

  let registration: ServiceWorkerRegistration | null;
  try {
    registration = await activeSimulatorWorker(appId);
  } catch {
    return "worker";
  }
  if (!registration) return "worker";
  try {
    const launchUrl = new URL("/apps/" + appId, window.location.origin);
    await registration.showNotification(appName + " · " + title, {
      body: detail + " · Fictional data",
      icon: launchUrl.href + "/192.png",
      data: { openSimulator: true },
    });
    return "sent";
  } catch {
    return "delivery";
  }
}
