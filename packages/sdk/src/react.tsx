import type { ComponentType, ReactNode } from "react";
import type { Morph } from "./index.js";
import type { Decision, VariantSpec } from "./types.js";
import { MorphInspector } from "./inspect.js";
import { MorphZoneRect } from "./zone-rect.js";

export { MorphInspector, MorphZoneRect };
export type { MorphZoneRectMessage } from "./zone-rect.js";

/**
 * Marks the root element of a registered component, so the Morph dashboard's hover inspector
 * can name it, in the original UI and in variants: `<div {...morphNode("BuyPrice")}>`.
 */
export const morphNode = (name: string) => ({ "data-morph-node": name });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>;

export interface MorphZoneProps {
  /** Zone id. Also the Morph slot id, e.g. "home-hero". */
  id: string;
  /** Server-side client from `createMorph`. */
  morph: Morph;
  /** Visitor id. Without it the zone shows its children (no decision). */
  userId?: string;
  /** Optional segment label (persona), only for reporting. */
  segment?: string;
  /** `?morph_preview=<variantId>`: render that variant (or the children for "original"). No exposure is logged. */
  preview?: string | string[];
  /** Components a generated variant may use, by name. `morph scan` reads this object. */
  components: Record<string, AnyComponent>;
  /** Optional wrapper around the rendered nodes of a generated variant (e.g. a fixed-size stage). */
  layout?: ComponentType<{ children: ReactNode }>;
  /**
   * Hover inspector for the Morph dashboard: pass `searchParams.morph_inspect === "1"`.
   * Only active together with `preview`. Outlines the hovered `morphNode` and blocks clicks in the zone.
   */
  inspect?: boolean;
  /** The original UI: `fallback={<HeroCarousel />}`. Shown for the default variant and on any error. */
  fallback?: ReactNode;
  /** Same as `fallback`, as children. Ignored when `fallback` is set. */
  children?: ReactNode;
}

/**
 * A polymorphic area of the page. Morph decides what it shows per user:
 * the original UI (`fallback`) or an AI-generated variant made only of `components`.
 *
 * ```tsx
 * <MorphZone
 *   id="home-hero"
 *   morph={morph}
 *   userId={uid}
 *   preview={sp.morph_preview}
 *   fallback={<HeroCarousel />}
 *   components={{ PromoBanner, ProductStrip }}
 * />
 * ```
 *
 * Async server component. It never breaks the page: any error renders the fallback.
 */
export async function MorphZone({ id, morph, userId, segment, preview, inspect, components, layout: Layout, fallback, children }: MorphZoneProps) {
  const original = fallback ?? children;
  const previewId = Array.isArray(preview) ? preview[0] : preview;
  // Previews (dashboard iframes) report the zone's real box, so the crop fits the variant.
  const inspector = previewId ? (
    <>
      <MorphZoneRect zone={id} variant={previewId} />
      {inspect ? <MorphInspector zone={id} /> : null}
    </>
  ) : null;
  let variant = "original";
  let spec: VariantSpec | undefined;
  let decision: Decision | undefined;
  try {
    if (previewId) {
      variant = previewId;
      if (previewId !== "original") spec = (await morph.zones.variant(id, previewId))?.spec;
    } else if (userId) {
      decision = await morph.decide({ slot: id, userId, segment });
      variant = decision.variant;
      spec = decision.spec;
    }
  } catch {
    spec = undefined;
    variant = "original";
  }

  const nodes = (spec?.nodes ?? [])
    .map((node, i) => {
      const C = components[node.component];
      return C ? <C key={`${i}-${node.component}`} {...(node.props ?? {})} /> : null;
    })
    .filter(Boolean);

  const attrs = {
    "data-morph-zone": id,
    "data-morph-variant": variant,
    "data-morph-preview": previewId ? "true" : undefined,
    "data-morph-decision": decision?.id,
    "data-morph-arm": decision?.arm,
    // display: contents keeps the page layout identical; `morph scan` screenshots the children's box.
    style: { display: "contents" },
  };

  if (!nodes.length) {
    // Default variant, unknown variant, preview of "original", or a spec with no known components.
    return (
      <div {...attrs} data-morph-variant={previewId || spec ? "original" : variant}>
        {original}
        {inspector}
      </div>
    );
  }
  return <div {...attrs}>{Layout ? <Layout>{nodes}</Layout> : nodes}{inspector}</div>;
}

export default MorphZone;
