import type { Decision, DecideRequest, GeneratedVariant, SlotDef, TrackRequest, Zone, ZoneRegistration } from "./types.js";
export type * from "./types.js";

export interface MorphOptions {
  /** Morph service URL, e.g. http://localhost:4000 */
  baseUrl: string;
  /** Your Morph key (`mk_…`, dashboard → Conectar). Server-only. Defaults to `process.env.MORPH_KEY`. */
  apiKey?: string;
  /** Abort the decision after this many ms and use the fallback. Default 3000. */
  timeoutMs?: number;
  fetch?: typeof fetch;
}

export interface UIContext {
  userId: string;
  user?: Record<string, unknown>;
  metrics?: Record<string, unknown>;
  ts?: string;
  segment?: string;
  metricsFrom?: "posthog";
}

/**
 * Server-side Morph client.
 *
 * ```ts
 * const morph = createMorph({ baseUrl: process.env.MORPH_URL! });
 * const { Component, decision } = await morph.ui.get('home-header', { userId, user, metrics }, registry);
 * ```
 */
export function createMorph(options: MorphOptions) {
  const f = options.fetch ?? fetch;
  const base = options.baseUrl.replace(/\/$/, "");
  const timeoutMs = options.timeoutMs ?? 3000;
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const apiKey = options.apiKey ?? env?.MORPH_KEY;
  const auth: Record<string, string> = apiKey ? { authorization: `Bearer ${apiKey}` } : {};

  async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
    const res = await f(`${base}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...auth },
      body: JSON.stringify(body),
      signal,
      cache: "no-store",
    } as RequestInit);
    if (!res.ok) throw new Error(`Morph ${path} failed: ${res.status} ${await res.text()}`);
    return (await res.json()) as T;
  }

  async function decide(req: DecideRequest): Promise<Decision> {
    return post<Decision>("/api/decide", req, AbortSignal.timeout(timeoutMs));
  }

  return {
    baseUrl: base,
    decide,
    zones: {
      /** Register (upsert) a zone. Used by `morph scan`. */
      register(reg: ZoneRegistration) {
        return post<{ zone: Zone }>("/api/zones", reg);
      },
      /** One generated variant of a zone, for preview mode. `null` when it does not exist (e.g. "original"). */
      async variant(zoneId: string, variantId: string): Promise<GeneratedVariant | null> {
        const res = await f(`${base}/api/zones/${encodeURIComponent(zoneId)}/variants/${encodeURIComponent(variantId)}`, {
          cache: "no-store",
          headers: auth,
          signal: AbortSignal.timeout(timeoutMs),
        } as RequestInit);
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`Morph variant ${zoneId}/${variantId} failed: ${res.status}`);
        return ((await res.json()) as { variant: GeneratedVariant }).variant ?? null;
      },
    },
    /** Register (upsert) the slots and variants declared in the company's repo. */
    registerCatalog(slots: SlotDef[]) {
      return post<{ ok: true }>("/api/catalog", { slots });
    },
    /** Send a conversion event (e.g. 'purchase'). */
    track(req: TrackRequest) {
      return post<{ ok: true }>("/api/events", req);
    },
    ui: {
      /**
       * Pick the variant for this user and return its component from your registry.
       * If Morph is unreachable, `fallback` (your default variant id) is used.
       */
      async get<C>(
        slot: string,
        ctx: UIContext,
        registry: Record<string, C>,
        fallback?: string,
      ): Promise<{ Component: C; decision: Decision }> {
        let decision: Decision;
        try {
          decision = await decide({ slot, ...ctx });
        } catch (err) {
          const variant = fallback ?? Object.keys(registry)[0]!;
          decision = {
            id: "offline",
            slot,
            variant,
            arm: "none",
            experimentId: null,
            source: "default",
            ms: 0,
            fallbackReason: String(err),
          };
        }
        const Component = registry[decision.variant] ?? registry[fallback ?? ""] ?? Object.values(registry)[0]!;
        return { Component, decision };
      },
    },
  };
}

export type Morph = ReturnType<typeof createMorph>;
