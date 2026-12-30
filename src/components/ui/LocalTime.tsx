"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, 5000);
  return () => clearInterval(id);
};

/** The current time in `timeZone`. Blank in the static HTML, filled in on the client. */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => new Date().toLocaleTimeString("en-US", { timeZone, hour: "numeric", minute: "2-digit" }),
    () => "",
  );
  return <span className="inline-block min-w-[4.5em] tabular-nums">{time}</span>;
}
