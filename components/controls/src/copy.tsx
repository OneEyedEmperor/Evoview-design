import { createContext, useContext, type ReactNode } from "react";
import { buildControlsConfig, defaultControlsLocale, type ControlsConfig, type ControlsCopy } from "./controls.config";

const ControlsContext = createContext<ControlsConfig | null>(null);
const fallback = buildControlsConfig(defaultControlsLocale);

/** Optional: supplies the locale's default labels to every control below it. */
export function ControlsProvider({ config, children }: { config: ControlsConfig; children: ReactNode }) {
  return <ControlsContext.Provider value={config}>{children}</ControlsContext.Provider>;
}

export function useControlsCopy(): ControlsCopy {
  return (useContext(ControlsContext) ?? fallback).copy;
}

/* Statuses added after a client's controls.config.tsx was written are read
   defensively: that file is client-owned and may predate the key. */
const NEXT_STATUS: Record<string, string> = { fr: "prochaine", en: "next" };

/** Spoken status of a progress cell, in the provider's locale. */
export function useStepStatus(): (state: "done" | "current" | "next" | "upcoming") => string {
  const config = useContext(ControlsContext) ?? fallback;
  const statuses = config.copy.stepStatus as ControlsCopy["stepStatus"] & { next?: string };
  return (state) => (state === "next" ? (statuses.next ?? NEXT_STATUS[String(config.locale)] ?? NEXT_STATUS.en) : statuses[state]);
}
