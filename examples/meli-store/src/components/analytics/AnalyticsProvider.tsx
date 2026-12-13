"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { initAnalytics, syncIdentity, track } from "@/lib/analytics";

/** Captures $pageview on every App Router navigation. */
function PageviewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const last = useRef<string | null>(null);

  useEffect(() => {
    const qs = searchParams.toString();
    const url = window.location.origin + pathname + (qs ? `?${qs}` : "");
    if (last.current === url) return; // StrictMode double-effect guard
    last.current = url;
    initAnalytics();
    syncIdentity();
    track("$pageview", { $current_url: url });
  }, [pathname, searchParams]);

  return null;
}

function num(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** One delegated click listener for every `[data-track]` element. */
function onClick(e: MouseEvent) {
  const target = e.target as Element | null;
  const el = target?.closest<HTMLElement>("[data-track]");
  if (!el) return;
  const d = el.dataset;
  switch (d.track) {
    case "product-link":
      track("product_clicked", {
        product_id: d.productId,
        source: d.source ?? "other",
        ...(d.position !== undefined ? { position: num(d.position) } : {}),
      });
      break;
    case "category":
      track("category_clicked", { category: d.category });
      break;
    case "hero-banner":
      track("banner_clicked", { banner_id: d.bannerId });
      break;
    case "buy-now":
      track("buy_clicked", { product_id: d.productId, price: num(d.price) });
      break;
  }
}

/** Fires banner_viewed once per banner when at least half of it is actually visible (carousel clipping respected). */
function useHeroBannerViews() {
  const pathname = usePathname();
  // Survives StrictMode's double effect run; reset on each navigation.
  const seenRef = useRef<{ path: string; ids: Set<string> } | null>(null);
  useEffect(() => {
    const banners = document.querySelectorAll<HTMLElement>('[data-track="hero-banner"]');
    if (banners.length === 0) return;
    if (seenRef.current?.path !== pathname) seenRef.current = { path: pathname, ids: new Set() };
    const seen = seenRef.current.ids;
    const fire = (el: HTMLElement) => {
      const id = el.dataset.bannerId;
      if (!id || seen.has(id)) return;
      seen.add(id);
      track("banner_viewed", { banner_id: id, position: num(el.dataset.position) });
    };
    // The first (active) banner always counts as viewed on load.
    fire(banners[0]);
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && fire(en.target as HTMLElement)),
      { threshold: 0.5 },
    );
    banners.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [pathname]);
}

export default function AnalyticsProvider() {
  useEffect(() => {
    initAnalytics();
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  useHeroBannerViews();

  return (
    <Suspense fallback={null}>
      <PageviewTracker />
    </Suspense>
  );
}
