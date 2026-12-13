"use client";

import posthog from "posthog-js";

const UID_KEY = "meli_uid";
const PERSONA_KEY = "meli_persona";

let initialized = false;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readCookie(key: string): string | null {
  try {
    const hit = document.cookie.split("; ").find((c) => c.startsWith(`${key}=`));
    return hit ? decodeURIComponent(hit.slice(key.length + 1)) : null;
  } catch {
    return null;
  }
}

/** Mirror the identity in a cookie so server components know who is visiting. */
function writeCookie(key: string, value: string) {
  try {
    document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // ignore
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // storage blocked: posthog's own persistence still keeps the identity
  }
}

/**
 * Identity contract: `?uid=<id>&persona=<name>` on any page identifies the visitor.
 * The uid is kept in localStorage so later navigations (without the query param) stay identified.
 */
export function syncIdentity() {
  if (typeof window === "undefined" || !initialized) return;
  const params = new URLSearchParams(window.location.search);
  const urlUid = params.get("uid");
  const urlPersona = params.get("persona");

  if (urlUid) {
    const storedUid = readStorage(UID_KEY);
    if (storedUid && storedUid !== urlUid) posthog.reset();
    writeStorage(UID_KEY, urlUid);
    if (urlPersona) writeStorage(PERSONA_KEY, urlPersona);
  }

  // No ?uid and nothing stored: adopt the anonymous id the server assigned (cookie set in src/proxy.ts),
  // so PostHog events and server-side code agree on the same user.
  if (!readStorage(UID_KEY)) {
    const fromCookie = readCookie(UID_KEY);
    if (fromCookie) writeStorage(UID_KEY, fromCookie);
  }
  const uid = readStorage(UID_KEY);
  if (!uid) return;
  const persona = urlPersona ?? readStorage(PERSONA_KEY) ?? undefined;
  writeCookie(UID_KEY, uid);
  if (persona) writeCookie(PERSONA_KEY, persona);
  if (posthog.get_distinct_id() !== uid || urlUid) {
    posthog.identify(uid, persona ? { persona } : undefined);
  }
}

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
    autocapture: false,
    // $pageview is captured manually on App Router route changes (see AnalyticsProvider).
    capture_pageview: false,
    capture_pageleave: true,
    person_profiles: "identified_only",
    // Traffic bots (Playwright/headless) must be captured: posthog-js drops bot user agents by default.
    opt_out_useragent_filter: true,
    // Keep the event stream to the explicit contract.
    capture_dead_clicks: false,
    enable_heatmaps: false,
    // Send each event immediately so short-lived bot sessions don't lose the tail of the funnel.
    request_batching: false,
  });
  initialized = true;
  syncIdentity();
  if (new URLSearchParams(window.location.search).has("ph_debug")) posthog.debug();
  (window as unknown as { posthog: typeof posthog }).posthog = posthog;
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  initAnalytics();
  if (!initialized) return;
  posthog.capture(event, properties);
}
