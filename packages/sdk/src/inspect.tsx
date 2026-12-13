"use client";

import { useEffect } from "react";

const ACCENT = "#7856FF";

/** Box of a marked node. A `display: contents` element has no box of its own: use its children's. */
export function boxOf(el: Element): DOMRect | null {
  const own = el.getBoundingClientRect();
  if (own.width || own.height) return own;
  let top = Infinity, left = Infinity, right = -Infinity, bottom = -Infinity;
  for (const child of Array.from(el.children)) {
    const r = boxOf(child);
    if (!r || (!r.width && !r.height)) continue;
    top = Math.min(top, r.top);
    left = Math.min(left, r.left);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  }
  return top === Infinity ? null : new DOMRect(left, top, right - left, bottom - top);
}

/**
 * Hover inspector for one zone (Morph dashboard previews, `?morph_inspect=1`).
 * Hovering an element inside the zone outlines the closest `[data-morph-node]` with a dashed box
 * and a chip with the component name. Clicks inside the zone are blocked while inspecting.
 * Renders nothing itself: the overlay lives in `document.body`, positioned `fixed`.
 */
export function MorphInspector({ zone }: { zone: string }) {
  useEffect(() => {
    const box = document.createElement("div");
    box.setAttribute("data-morph-inspector", "");
    Object.assign(box.style, {
      position: "fixed", zIndex: "2147483647", pointerEvents: "none", display: "none",
      border: `2px dashed ${ACCENT}`, borderRadius: "4px", background: "rgba(120, 86, 255, 0.06)", boxSizing: "border-box",
    });
    const chip = document.createElement("span");
    Object.assign(chip.style, {
      // Inside the box: in a cropped preview (dashboard iframe), anything above the zone is cut off.
      position: "absolute", left: "0", top: "0", padding: "1px 6px", borderRadius: "0 0 4px 0",
      background: ACCENT, color: "#fff", font: "600 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace", whiteSpace: "nowrap",
    });
    box.appendChild(chip);
    document.body.appendChild(box);

    let current: Element | null = null;
    const inZone = (t: EventTarget | null): Element | null =>
      t instanceof Element ? t.closest(`[data-morph-zone="${CSS.escape(zone)}"]`) : null;

    const draw = () => {
      const r = current ? boxOf(current) : null;
      if (!current || !r) {
        box.style.display = "none";
        return;
      }
      Object.assign(box.style, { display: "block", top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
      chip.textContent = current.getAttribute("data-morph-node");
    };

    const onOver = (e: MouseEvent) => {
      const zoneEl = inZone(e.target);
      const node = zoneEl ? (e.target as Element).closest("[data-morph-node]") : null;
      current = node && zoneEl?.contains(node) ? node : null;
      draw();
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        current = null;
        draw();
      }
    };
    const block = (e: Event) => {
      if (inZone(e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const redraw = () => draw();

    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("click", block, true);
    document.addEventListener("auxclick", block, true);
    document.addEventListener("submit", block, true);
    window.addEventListener("scroll", redraw, true);
    window.addEventListener("resize", redraw);
    return () => {
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("click", block, true);
      document.removeEventListener("auxclick", block, true);
      document.removeEventListener("submit", block, true);
      window.removeEventListener("scroll", redraw, true);
      window.removeEventListener("resize", redraw);
      box.remove();
    };
  }, [zone]);
  return null;
}

export default MorphInspector;
