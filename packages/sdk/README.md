# @alejorrojas/morph

The server-side SDK and CLI for Morph. Scan your UI zones, choose a UI variant
for each user, compare personalization against your control experience, and track conversions.

## Install

```sh
npm install @alejorrojas/morph
```

Requires Node.js 18+ and a running Morph service. Distributed as ESM JavaScript
with TypeScript declarations. The package includes the `morph` CLI and its
Playwright/tsx dependencies; importing the core client does not load that tooling.
It is a client for the service, not a standalone experiment engine.
The optional `@alejorrojas/morph/react` entry requires React 19+ and supports
async server components.

## Scan your app

The CLI is included starting in `0.1.1`; no separate CLI package is needed.
After installing, run this from your application folder:

```sh
npx morph --help
npx morph scan --app http://localhost:3000 --service http://localhost:4000
```

Or add `"morph": "morph scan"` to your application's scripts and run
`npm run morph`. With no local install, use
`npx --package=@alejorrojas/morph@0.1.7 morph scan`.

The scan needs your Morph key (`mk_…`, dashboard → Conectar): it links the
zone to your account, and Morph rejects scans without it. Put it in
`.env.local` (the CLI reads `MORPH_KEY` and `MORPH_URL` from the environment,
`.env.local` or `.env`) or pass `--key`. Never commit it.

```sh
MORPH_URL=http://localhost:4000
MORPH_KEY=mk_...
```

Start your app and the Morph service first. The scanner uses an installed
Google Chrome to capture the original zone, reads component descriptions and
props from your source, and sends the zone to the service.

Optional `morph.config.json` in your app root:

```json
{
  "app": "http://localhost:3000",
  "service": "http://localhost:4000",
  "src": "src",
  "viewport": { "width": 1440, "height": 900 },
  "zones": {
    "home": {
      "route": "/",
      "base": {
        "nodes": [
          { "component": "CategoryShortcuts", "props": {} },
          { "component": "ProductRail", "props": { "title": "Ofertas", "productIds": ["p1", "p2", "p3"] } }
        ]
      }
    }
  }
}
```

Use `--cwd /path/to/app` to scan another folder. A `context` property can
provide an inline object, `{ "file": "context.json" }`, or
`{ "script": "scripts/morph-context.ts", "export": "default" }`.
Context scripts execute as local application code.

`base` describes the zone's original UI with its registered components, top to
bottom. Variants start from it: they may reorder its sections, change their copy
and data, and add up to two sections built from registered components, but they
never drop one, so the page is never left empty. It accepts the same sources as
`context` and returns `{ nodes }`. Without a base, each variant replaces the whole zone.

## Create a client

```ts
import { createMorph } from "@alejorrojas/morph";

const morph = createMorph({
  baseUrl: process.env.MORPH_URL ?? "http://localhost:4000",
  apiKey: process.env.MORPH_KEY,
  timeoutMs: 3000,
});
```

Use the SDK in your server code. Decisions and previews for a scanned zone
require the key of the account that owns it. Keep model/provider credentials on the Morph
service; they are not needed by this client.

## Register your variants

```ts
await morph.registerCatalog([
  {
    id: "home-header",
    description: "The store homepage header",
    variants: [
      {
        id: "default",
        description: "The current production experience",
        isDefault: true,
        approved: true,
      },
      {
        id: "free-shipping",
        description: "Emphasizes free shipping for delivery-sensitive users",
        approved: true,
      },
    ],
  },
]);
```

Register during application setup, not on every page request.
Create and manage the experiment from the Morph dashboard.

## Ask for a decision

```ts
const decision = await morph.decide({
  slot: "home-header",
  userId: "user-123",
  user: { country: "AR" },
  metrics: { purchases: 2 },
});

console.log(decision.variant, decision.arm);
```

An exposure is recorded by the service when it makes a decision.
`decide` rejects on a network failure, timeout or non-success HTTP response.

## Render a generated zone with React

```tsx
import { createMorph } from "@alejorrojas/morph";
import { MorphZone } from "@alejorrojas/morph/react";
import { CategoryShortcuts, ProductRail, OriginalHome } from "./components.js";

const morph = createMorph({
  baseUrl: process.env.MORPH_URL ?? "http://localhost:4000",
});

export async function Home({ userId }: { userId: string }) {
  return (
    <MorphZone
      id="home"
      morph={morph}
      userId={userId}
      components={{ CategoryShortcuts, ProductRail }}
    >
      <OriginalHome />
    </MorphZone>
  );
}
```

Register and generate the zone using the Morph service and the included
`morph scan` CLI. `MorphZone` renders the original children when there is no
visitor ID, no generated variant, or the service fails. Only components present
in the supplied registry are rendered. Register the components the zone already
shows; don't create new ones for the AI.

The client also exposes `morph.zones.register(registration)` and
`morph.zones.variant(zoneId, variantId)` for zone registration and previews.

### Hover inspector

The Morph dashboard previews each zone with `?morph_preview=<id>&morph_inspect=1`.
Pass `inspect={searchParams.morph_inspect === "1"}` to `MorphZone` (it only
turns on together with `preview`) and mark the root of each component with
`morphNode`. Hovering a marked element outlines it and shows its name; clicks
inside the zone are blocked while inspecting.

```tsx
import { morphNode } from "@alejorrojas/morph/react";

export function ProductRail(props: ProductRailProps) {
  return <section {...morphNode("ProductRail")} className="rail">…</section>;
}
```

## Choose a component with a fallback

The registry can hold React components or any other values; the SDK itself does
not depend on React. For example, in a server-rendered React application:

```tsx
import { createMorph } from "@alejorrojas/morph";
import { DefaultHeader, FreeShippingHeader } from "./headers.js";

const morph = createMorph({
  baseUrl: process.env.MORPH_URL ?? "http://localhost:4000",
});

const registry = {
  default: DefaultHeader,
  "free-shipping": FreeShippingHeader,
};

export async function PersonalizedHeader({ userId }: { userId: string }) {
  const { Component } = await morph.ui.get(
    "home-header",
    { userId },
    registry,
    "default",
  );

  return <Component />;
}
```

Pass a non-empty registry and a fallback ID present in it. If the service is
unavailable, `ui.get` returns the fallback and an offline decision with
`fallbackReason`. If the service returns an unknown variant, the registered
fallback component is used.

## Track a conversion

```ts
await morph.track({
  userId: "user-123",
  event: "purchase",
  properties: { amount: 24990, currency: "ARS" },
});
```

Use the same user ID as the exposure and the conversion event configured in
the experiment. Send the event only once for the real action; the SDK does not
deduplicate or retry requests automatically.

## Options and types

- `baseUrl`: required Morph service URL.
- `apiKey`: your Morph key, default `process.env.MORPH_KEY`. Server-only.
- `timeoutMs`: decision timeout, default `3000`. Applies to `decide` and the
  decision request made by `ui.get`, not to registration or tracking.
- `fetch`: optional custom `fetch` implementation.

All shared contracts are exported:

```ts
import type {
  Decision,
  Experiment,
  ExperimentResults,
  MorphOptions,
  SlotDef,
  UIContext,
} from "@alejorrojas/morph";
```

## Developing in the monorepo

```sh
npm install
npm run build -w @alejorrojas/morph
npm run typecheck -w @alejorrojas/morph
```

Workspace installation builds the SDK with `prepare`. After modifying its source,
rebuild it so local consumers use the updated JavaScript and declarations.

## License

MIT. See [LICENSE](./LICENSE).
