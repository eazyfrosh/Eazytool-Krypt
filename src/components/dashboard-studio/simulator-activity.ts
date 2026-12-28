"use client";

import { createContext, useContext, useRef, useState } from "react";
import type { ZodType } from "zod";
import { simulatorActivityStorage } from "@/services/dashboard-studio/storage";

// Only the app launch route supplies this context. Studio previews stay isolated.
export const SimulatorActivity = createContext<(() => void) | null>(null);

export function useSimulatorActivity<T>(key: string, schema: ZodType<T>, initial: T) {
  const onSaveFailure = useContext(SimulatorActivity);
  const [activity, setActivity] = useState<T>(() => {
    if (!onSaveFailure) return initial;
    return schema.safeParse(simulatorActivityStorage.read(key)).data ?? initial;
  });
  const latest = useRef(activity);

  function commit(update: (previous: T) => T) {
    // Read the latest saved ledger so another open window's entries are retained.
    const stored = onSaveFailure ? schema.safeParse(simulatorActivityStorage.read(key)).data : undefined;
    const next = update(stored ?? latest.current);
    if (onSaveFailure && (!schema.safeParse(next).success || !simulatorActivityStorage.write(key, next))) {
      onSaveFailure();
      return false;
    }
    latest.current = next;
    setActivity(next);
    return true;
  }

  return [activity, commit] as const;
}
