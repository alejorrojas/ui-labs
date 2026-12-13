# Meli store (UI Labs example)

A Mercado Libre style store built with Next.js 16. It has a home page with a hero carousel, product pages, a checkout and a purchase confirmation page, and it already sends events to PostHog.

It does **not** use UI Labs yet. That is the point: it's the starting line for trying the onboarding end to end, the same way you would on your own app.

## How to test

### 1. Run the store

```sh
git clone https://github.com/alejorrojas/ui-labs.git
cd ui-labs/examples/meli-store
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. `.env.example` already points to the demo PostHog project, so page views, clicks and purchases start flowing right away.

### 2. Demo PostHog project

This is a demo project made for trying UI Labs. The project API key is public on purpose; don't use it for anything else.

| | Value |
| --- | --- |
| Project API key (the store sends events with it) | `phc_oMJ8QHAm75HsBtW2mEsjQfuqtzrExS2VaXSzSdj6BiKH` |
| Personal API key (UI Labs reads events with it) | Shared privately with evaluators (PostHog revokes personal keys published on GitHub) |
| Project ID | `814213` |
| App host | `https://us.posthog.com` |
| Capture host | `https://us.i.posthog.com` |

### 3. Onboard the store to UI Labs

1. Sign up at [https://morph-service-production.up.railway.app](https://morph-service-production.up.railway.app/login) and open **Connect**.
2. Copy the prompt from step 1 (it includes your `mk_…` key) and paste it into your coding agent (Claude Code, Cursor, Codex…) opened in `examples/meli-store`. The agent installs `@alejorrojas/morph`, wraps the home hero in a `<MorphZone>`, adds `morph.config.json` and runs `npm run morph` to register the zone. The store keeps its visitor id in the `meli_uid` cookie, which is also the PostHog distinct id, so the agent should reuse it.
3. Back in **Connect**, the zone appears once the scan reaches UI Labs. Connect PostHog with the app host and project ID from the table above, plus the personal API key you were given (or your own PostHog project's).
4. Click **Analyze users** to group the store's real visitors into segments.
5. Open the zone, click **Generate** and review the variants. Each preview renders the store's own components; approve the ones you like to start the experiment.
6. Reload http://localhost:3000 (or open `/?morph_preview=<variant id>`) to see a variant in the store. Buying something on `/compra-realizada` is the conversion UI Labs measures.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

See [ANALYTICS.md](ANALYTICS.md) for the events the store sends to PostHog.
