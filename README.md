# UI Labs

**Infinite A/B testing.** One server-side call picks the version of your UI each user sees, measures it against a control group, and learns from every visit.

```tsx
export async function HomeHeader({ id }: { id: string }) {
  const user = await db.user.get(id);

  const { Component: Header } = await morph.ui.get(
    "home-header",
    { userId: id, user },
    { default: DefaultHeader, "free-shipping": FreeShippingHeader, tech: TechHeader },
    "default", // shown if UI Labs is unreachable
  );

  return <Header />;
}
```

This repository is the open-source UI Labs library: the SDK, the React integration and the `morph` CLI, published on npm as [`@alejorrojas/morph`](https://www.npmjs.com/package/@alejorrojas/morph). `morph` is the package name; UI Labs is the product.

## What's inside

| Path | What it is |
| --- | --- |
| [`packages/sdk`](packages/sdk) | `createMorph`, `morph.ui.get`, `morph.track`, catalog and zone registration, shared types. No React dependency in the core. |
| [`packages/sdk/src/react.tsx`](packages/sdk/src/react.tsx) | `<MorphZone>`: an async server component that renders AI-generated variants built only from your own components, and falls back to your original UI on any error. |
| [`packages/cli`](packages/cli) | `morph scan`: finds your zones, captures them with Chrome, reads component props from source and registers them. Ships inside the SDK package. |

## Install

```sh
npm install @alejorrojas/morph
```

```ts
import { createMorph } from "@alejorrojas/morph";

export const morph = createMorph({ baseUrl: process.env.MORPH_URL! }); // MORPH_KEY is read from the env
```

Register a slot and its variants, ask for a decision, and report the conversion:

```ts
await morph.registerCatalog([
  {
    id: "home-header",
    variants: [
      { id: "default", description: "Current homepage header", isDefault: true },
      { id: "free-shipping", description: "For shoppers who care about delivery cost" },
    ],
  },
]);

const { Component, decision } = await morph.ui.get("home-header", { userId }, registry, "default");

await morph.track({ userId, event: "purchase" });
```

The full API, with options, return types and the zone workflow, is in the [SDK README](packages/sdk/README.md).

## How it works

- **Server-side, no flicker.** The variant is chosen before your HTML renders. Nothing extra ships to the browser.
- **Never breaks your page.** Timeouts, network errors and unknown variants all resolve to your fallback.
- **Measured, not guessed.** Every decision is an exposure; users are split into a UI Labs arm and a control arm with a stable hash, and lift is reported with a confidence interval.
- **Our own model.** An LLM teacher labels decisions; a small per-slot model trained on its probabilities takes over once it agrees with the teacher, answering in microseconds.
- **Generated variants are data, not code.** A variant is a list of your registered components with props. Unknown components are never rendered.

## Develop

```sh
npm install
npm run build
npm run typecheck
```

Requires Node.js 18+. The optional React entry requires React 19+.

## License

[MIT](LICENSE)
