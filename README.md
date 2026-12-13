# UI Labs

**Infinite A/B testing.** One server-side call picks the version of your UI each user sees, measures it against a control group, and learns from every visit.

```tsx
<MorphZone
  id="home-hero"
  morph={morph}
  userId={uid}
  fallback={<HeroCarousel />}              // your current UI, shown whenever UI Labs has nothing better
  components={{ PromoBanner, ProductStrip }} // the only building blocks generated variants may use
/>
```

This repository is the open-source UI Labs library: the SDK, the React integration and the `morph` CLI, published on npm as [`@alejorrojas/morph`](https://www.npmjs.com/package/@alejorrojas/morph). `morph` is the package name; UI Labs is the product.

## How to test

[`examples/meli-store`](examples/meli-store) is a Mercado Libre style store that doesn't use UI Labs yet, wired to a public demo PostHog project. Clone it, run it, paste the UI Labs onboarding prompt into your coding agent and generate variants for its hero. Steps and keys are in its [README](examples/meli-store/README.md#how-to-test).

## What's inside

| Path | What it is |
| --- | --- |
| [`packages/sdk`](packages/sdk) | `createMorph`, `morph.decide`, `morph.track`, zone registration, shared types. No React dependency in the core. |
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

Wrap a zone, register it with `npx morph scan`, then report conversions from the server:

```tsx
import { MorphZone, morphNode } from "@alejorrojas/morph/react";

<MorphZone id="home-hero" morph={morph} userId={uid} fallback={<HeroCarousel />} components={{ PromoBanner, ProductStrip }} />;

await morph.track({ userId: uid, event: "purchase" });
```

The full API, with options, return types and the zone workflow, is in the [SDK README](packages/sdk/README.md).

## How it works

- **Server-side, no flicker.** The variant is chosen before your HTML renders. Nothing extra ships to the browser.
- **Never breaks your page.** Timeouts, network errors and unknown variants all render your `fallback`.
- **Measured, not guessed.** Every decision is an exposure; users are split into a UI Labs arm and a control arm with a stable hash, and lift is reported with a confidence interval.
- **Our own model.** An LLM teacher labels decisions; a small per-zone model trained on its probabilities takes over once it agrees with the teacher, answering in microseconds.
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
