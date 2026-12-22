"use client";

import { useEffect, useState } from "react";

export type Opened = {
  counts: Record<string, number>;
  state: "loading" | "live" | "off" | "error";
};

const REFRESH_MS = 20_000;

/** Keeps opened counts fresh while the page is visible. */
export function useOpened(ids: string[]): Opened {
  const [opened, setOpened] = useState<Opened>({ counts: {}, state: "loading" });
  const list = ids.join(",");

  useEffect(() => {
    if (!list) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function refresh() {
      clearTimeout(timer);
      if (stopped || document.hidden) return;
      let next: Partial<Opened> = { state: "error" };
      try {
        const response = await fetch("/api/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ events: list.split(",") }),
          signal: AbortSignal.timeout(10_000),
        });
        const body = await response.json();
        if (response.ok) next = { counts: body.opened, state: "live" };
        else if (body.error === "tracking_off") next = { state: "off" };
      } catch {
        // Keep the last counts and try again on the next round.
      }
      if (stopped) return;
      setOpened((now) => ({ ...now, ...next }));
      if (next.state !== "off") timer = setTimeout(refresh, REFRESH_MS);
    }

    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [list]);

  return opened;
}
