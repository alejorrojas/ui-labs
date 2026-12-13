// Shared contract between the SDK, the Morph service, the dashboard and the simulator.

export type SlotId = string;
export type VariantId = string;

/** A screen/component variant the company approved, declared in its repo. */
export interface VariantDef {
  id: VariantId;
  /** What Jev reads to decide. Describe who this variant is good for. */
  description: string;
  /** The current production screen (control arm). Exactly one per slot. */
  isDefault?: boolean;
  /** Only approved variants can be shown by Morph. Default: true. */
  approved?: boolean;
}

export interface SlotDef {
  id: SlotId;
  description?: string;
  variants: VariantDef[];
}

/** 'default' = everyone sees the default variant. 'morph' = Jev picks per user (after a promotion). */
export type SlotMode = "default" | "morph";

export interface CatalogSlot extends SlotDef {
  mode: SlotMode;
}

/** Context sent to Morph for one decision. */
export interface DecideRequest {
  slot: SlotId;
  userId: string;
  /** Company data about the user (from its DB). */
  user?: Record<string, unknown>;
  /** Behaviour metrics (e.g. from PostHog). */
  metrics?: Record<string, unknown>;
  /** Optional client timestamp (ISO). The simulator uses it to compress 24 h. */
  ts?: string;
  /** Optional segment label (e.g. persona or user type), only used for reporting insights. */
  segment?: string;
  /** 'posthog' = read (and merge) this user's behaviour from PostHog. If `metrics` is omitted, Morph reads PostHog anyway when configured. */
  metricsFrom?: "posthog";
}

/**
 * - experiment arms: 'morph' (Jev picks per user) / 'control' (default variant)
 * - 'promoted': no experiment running, slot mode is 'morph'
 * - 'none': no experiment, slot mode is 'default'
 */
export type Arm = "morph" | "control" | "promoted" | "none";

export interface Decision {
  id: string;
  slot: SlotId;
  variant: VariantId;
  arm: Arm;
  experimentId: string | null;
  /** model = Jev decided now, cache = reused this user's earlier Jev decision, default = default variant (control, no Jev, or fallback). */
  source: "model" | "cache" | "default";
  /** Server-side decision latency in ms (total: includes reading the user's metrics from PostHog). */
  ms: number;
  /** Time spent in the model call alone (Jev or the Morph model), in ms. Set when source is 'model'. */
  modelMs?: number;
  /** Jev's distribution over variants, when available. */
  probabilities?: Record<VariantId, number>;
  /** Set when Jev failed and we fell back to the default. */
  fallbackReason?: string;
  /**
   * Which model decided when source is 'model': Jev (the teacher LLM) or "morph", Morph's own model distilled from Jev.
   * ("student" in older versions; the service migrates stored rows to "morph".)
   */
  model?: "jev" | "morph";
  /** Where the behaviour metrics Jev saw came from. */
  metricsSource?: "request" | "posthog";
  /** Set when the variant is an AI-generated one: the zone renders this instead of its children. */
  spec?: VariantSpec;
}

export interface TrackRequest {
  userId: string;
  /** Conversion event name, e.g. 'purchase'. */
  event: string;
  properties?: Record<string, unknown>;
  ts?: string;
}

export type ExperimentStatus = "running" | "promoted" | "stopped";

export interface Experiment {
  id: string;
  slot: SlotId;
  /** % of users (0-100) in the 'morph' arm. The rest are 'control'. */
  trafficPct: number;
  /** Conversion event that counts as success. Default 'purchase'. */
  conversionEvent: string;
  status: ExperimentStatus;
  winner: "morph" | "control" | null;
  createdAt: string;
  endedAt: string | null;
}

export interface ArmStats {
  /** Distinct users exposed in this arm. */
  users: number;
  /** Distinct exposed users who converted after their first exposure. */
  conversions: number;
  rate: number;
  /** Beta posterior params (conversions + 1, users - conversions + 1) to draw the curve. */
  alpha: number;
  beta: number;
}

export type Verdict = "morph_wins" | "control_wins" | "no_difference" | "not_enough_data";

export interface ExperimentResults {
  experiment: Experiment;
  arms: { morph: ArmStats; control: ArmStats };
  /** Relative lift of morph vs control: rate_morph / rate_control - 1. Null if control rate is 0. */
  lift: number | null;
  /** 95% CI of the relative lift. */
  liftCi: [number, number] | null;
  /** Probability that morph's true rate > control's (from the Beta posteriors). */
  probMorphBetter: number;
  verdict: Verdict;
  /** Cumulative conversion rate per arm over (event) time. */
  timeline: Array<{ ts: string; morphRate: number; controlRate: number; morphUsers: number; controlUsers: number }>;
  /** How often each variant was shown in the morph arm. */
  variantMix: Record<VariantId, number>;
  /** Conversion rate per variant in the morph arm. */
  variantRates: Record<VariantId, { users: number; conversions: number; rate: number }>;
  /** Average model decision time (model_ms; falls back to the total ms for older rows). */
  avgModelMs: number | null;
  minUsersPerArm: number;
}

export interface SegmentArmStats {
  users: number;
  conversions: number;
  rate: number;
}

/** Per-segment breakdown of an experiment (informational only; promotion stays global). */
export interface SegmentInsight {
  /** Segment label from DecideRequest.segment; null = decisions sent without a segment. */
  segment: string | null;
  users: number;
  arms: { morph: SegmentArmStats; control: SegmentArmStats };
  /** rate_morph / rate_control - 1. Null if control rate is 0 or morph has no users. */
  lift: number | null;
  /** 95% CI of the relative lift (log risk-ratio). */
  liftCi: [number, number] | null;
  /** Variant Jev showed most in this segment's morph arm. */
  topVariant: { variant: VariantId; share: number; users: number } | null;
  /** Best-converting variant in this segment's morph arm (only variants with >= minVariantUsers users). */
  bestVariant: { variant: VariantId; rate: number; users: number; conversions: number } | null;
  verdict: Verdict;
  minUsersPerArm: number;
  minVariantUsers: number;
}

// ---------------------------------------------------------------------------
// Zones: polymorphic areas wrapped with <MorphZone> and scanned with `npm run morph`.
// A zone is also a slot: its default variant is "original" (the UI as coded).
// AI-generated variants are slot variants that carry a `spec`.
// ---------------------------------------------------------------------------

/** A component the zone may use to build variants, found by `morph scan`. */
export interface ZoneComponent {
  /** Export name, e.g. "PromoBanner". Must match a key of MorphZone's `components`. */
  name: string;
  /** Source file, relative to the app root. */
  file: string;
  /** From the component's JSDoc. Tells the AI what it is for. */
  description?: string;
  /** TypeScript source of its props type, e.g. "{ title: string; productIds: string[] }". */
  props: string;
}

/** One rendered component in a variant. Variants are data, never code. */
export interface VariantNode {
  component: string;
  props?: Record<string, unknown>;
  /** Index of the `base` section this node comes from; absent for sections the variant added. */
  baseIndex?: number;
}

/** What the zone renders for a variant: these components, top to bottom. */
export interface VariantSpec {
  nodes: VariantNode[];
}

export interface ZoneRect {
  x: number;
  y: number;
  width: number;
  height: number;
  viewportWidth: number;
}

/** Sent by `morph scan` (POST /api/zones). */
export interface ZoneRegistration {
  /** Same as the slot id, e.g. "home-hero". */
  zoneId: string;
  /** Where the app runs, e.g. "http://localhost:3000". */
  appUrl: string;
  /** Route where the zone lives, e.g. "/". */
  route: string;
  components: ZoneComponent[];
  /** outerHTML of the zone as the user sees it now. */
  html: string;
  /** PNG screenshot of the zone, as a data URL. */
  screenshot?: string;
  /**
   * Bounding box of the zone in document coordinates (CSS px), measured at a viewport
   * `viewportWidth` wide. The dashboard uses it to crop a live preview to just the zone.
   */
  rect?: ZoneRect;
  /** Allowed data the AI may reference in props (e.g. product ids with titles and categories). */
  context?: Record<string, unknown>;
  /**
   * The zone's original UI described with its registered components, top to bottom (from
   * `morph.config.json` → `zones.<id>.base`). Variants start from it: they may reorder its sections,
   * change their copy and data, and add a couple of sections built from registered components,
   * but they never drop one. Without it, a variant replaces the whole zone.
   */
  base?: VariantSpec;
}

export interface GeneratedVariant {
  id: VariantId;
  zoneId: string;
  /** Short name, e.g. "Gamer: joysticks en cuotas". */
  title: string;
  /** Why this could convert better. */
  hypothesis: string;
  /** Who it is for. Jev reads this to pick it per user. */
  description: string;
  spec: VariantSpec;
  approved: boolean;
  createdAt: string;
  /** The real user segment (from PostHog analysis) this variant targets, when segments existed at generation time. */
  segmentId?: string;
}

export interface Zone extends ZoneRegistration {
  scannedAt: string;
  variants: GeneratedVariant[];
}

/** POST /api/zones/:id/generate */
export interface GenerateRequest {
  /** Default 10. */
  count?: number;
  /** Optional extra instructions from the user. */
  brief?: string;
  /** Force the deterministic mock generator, even when an LLM key is configured. */
  mock?: boolean;
}

/** POST /api/zones/:id/generate response. */
export interface GenerateResponse {
  variants: GeneratedVariant[];
  mode: "ai" | "mock";
  /** e.g. "openai:gpt-6.2-sol" when mode is "ai". */
  model?: string;
  /** Why it used the mock (no key, AI error, mock requested). */
  fallbackReason?: string;
  ms: number;
}

// ---------------------------------------------------------------------------
// PostHog integration + real user segments (see docs/ZONES.md "Paso de PostHog").
// ---------------------------------------------------------------------------

/** GET/POST /api/integrations/posthog response. Never carries the full key. */
export interface PosthogIntegration {
  connected: boolean;
  host: string | null;
  projectId: string | null;
  /** e.g. "phx_…abcd". */
  keyPreview: string | null;
  /** "settings" = saved from the UI; "env" = fallback to POSTHOG_* in .env.local. */
  source?: "settings" | "env";
  /** Events in the last 30 days, from the validation query. */
  eventsLast30d?: number;
  lastCheckedAt?: string;
}

/** POST /api/integrations/posthog body. */
export interface PosthogIntegrationRequest {
  host: string;
  projectId: string;
  personalApiKey: string;
}

/** A group of real users found from their PostHog behaviour. */
export interface UserSegment {
  id: string;
  /** Spanish (rioplatense) name, e.g. "Compradores de electro". */
  name: string;
  description: string;
  /** 0-1. Shares of all segments sum to ~1. */
  share: number;
  /** Users in this segment (counted from the data, not estimated). */
  users: number;
  traits: string[];
  topCategories: string[];
}

/** POST /api/segments/analyze response. */
export interface AnalyzeSegmentsResponse {
  segments: UserSegment[];
  usersAnalyzed: number;
  ms: number;
  mode: "ai" | "rules";
  /** e.g. "openai:gpt-6.2-sol" when mode is "ai". */
  model?: string;
  fallbackReason?: string;
  analyzedAt: string;
}

/** GET /api/segments response. */
export interface SegmentsResponse {
  segments: UserSegment[];
  analyzedAt: string;
  usersAnalyzed?: number;
  mode?: "ai" | "rules";
}
