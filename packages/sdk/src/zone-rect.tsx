"use client";

import { useEffect } from "react";
import { boxOf } from "./inspect.js";

/**
 * Message a zone preview posts to its parent window (the UI Labs dashboard iframe),
 * so the dashboard crops to the variant's real box instead of the original zone's scanned rect.
 * `rect` is in document coordinates (CSS px); `viewportWidth` is the page's `innerWidth`.
 */
export interface MorphZoneRectMessage {
  type: "morph:zone-rect";
  zoneId: string;
  variant: string;
  rect: { x: number; y: number; width: number; height: number; viewportWidth: number };
}

/**
 * Measures a previewed zone and posts `morph:zone-rect` to `window.parent`: on mount, on load,
 * after fonts and images load, and whenever the zone or page resizes. No-op outside an iframe.
 * Renders nothing.
 */
export function MorphZoneRect({ zone, variant }: { zone: string; variant: string }) {
  useEffect(() => {
    if (window.parent === window) return;
    const selector = `[data-morph-zone="${CSS.escape(zone)}"]`;
    let last = "";
    let frame = 0;
    const post = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = document.querySelector(selector);
        const r = el ? boxOf(el) : null;
        if (!r || !r.width || !r.height) return;
        const rect = {
          x: Math.round(r.left + window.scrollX),
          y: Math.round(r.top + window.scrollY),
          width: Math.round(r.width),
          height: Math.round(r.height),
          viewportWidth: window.innerWidth,
        };
        const key = JSON.stringify(rect);
        if (key === last) return;
        last = key;
        const msg: MorphZoneRectMessage = { type: "morph:zone-rect", zoneId: zone, variant, rect };
        window.parent.postMessage(msg, "*");
      });
    };

    const ro = new ResizeObserver(post);
    const observe = () => {
      ro.disconnect();
      ro.observe(document.documentElement);
      const el = document.querySelector(selector);
      if (el) for (const child of Array.from(el.children)) ro.observe(child);
    };
    const el = document.querySelector(selector);
    const mo = el ? new MutationObserver(() => { observe(); post(); }) : null;
    mo?.observe(el!, { childList: true, subtree: true });
    observe();
    post();
    // Image `load` events don't bubble: listen in the capture phase.
    document.addEventListener("load", post, true);
    window.addEventListener("load", post);
    window.addEventListener("resize", post);
    document.fonts?.ready.then(post).catch(() => {});
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo?.disconnect();
      document.removeEventListener("load", post, true);
      window.removeEventListener("load", post);
      window.removeEventListener("resize", post);
    };
  }, [zone, variant]);
  return null;
}

export default MorphZoneRect;
