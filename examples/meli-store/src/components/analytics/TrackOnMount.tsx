"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

/** Renders nothing; captures `event` once when the page mounts. */
export default function TrackOnMount({ event, properties }: { event: string; properties?: Record<string, unknown> }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return; // StrictMode double-effect guard
    fired.current = true;
    track(event, properties);
  }, [event, properties]);
  return null;
}
