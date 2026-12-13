// `morph scan`: find <MorphZone>s, snapshot them in Chrome and register them with UI Labs.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { tsImport } from "tsx/esm/api";
import type { VariantNode, VariantSpec, ZoneRegistration } from "@alejorrojas/morph";
import { scanSource } from "./scan-source.js";

type ContextSource = { file?: string; script?: string; export?: string } | Record<string, unknown>;

interface MorphConfig {
  app?: string;
  service?: string;
  /** Source dir to scan, relative to the app root. Default "src". */
  src?: string;
  viewport?: { width: number; height: number };
  /** Context for every zone (unless the zone sets its own). */
  context?: ContextSource;
  /**
   * `base`: the zone's original UI as registered components, top to bottom. Same sources as `context`
   * (inline, file or script); the value is `{ nodes: [...] }` or the nodes array itself.
   */
  zones?: Record<string, { route?: string; context?: ContextSource; base?: ContextSource | VariantNode[] }>;
}

const c = {
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`,
  dim: (s: string) => `\x1b[2m${s}\x1b[0m`,
  bold: (s: string) => `\x1b[1m${s}\x1b[0m`,
};

function parseArgs(argv: string[]) {
  const [cmd, ...rest] = argv;
  const opts: Record<string, string> = {};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]!;
    if (!a.startsWith("--")) continue;
    const [k, v] = a.slice(2).split("=");
    opts[k!] = v ?? rest[++i] ?? "";
  }
  return { cmd, opts };
}

function fail(msg: string): never {
  console.error(c.red(`✗ ${msg}`));
  process.exit(1);
}

async function loadContext(src: ContextSource | undefined, appRoot: string): Promise<Record<string, unknown> | undefined> {
  if (!src) return undefined;
  if (typeof src.file === "string") return JSON.parse(fs.readFileSync(path.resolve(appRoot, src.file), "utf8"));
  if (typeof src.script === "string") {
    const mod = await tsImport(pathToFileURL(path.resolve(appRoot, src.script)).href, import.meta.url);
    // tsx exposes transpiled CommonJS through default in apps without "type": "module".
    const namespace = mod.default?.__esModule ? mod.default : mod;
    const exp = namespace[(src.export as string | undefined) ?? "default"];
    const value = typeof exp === "function" ? await exp() : await exp;
    return value as Record<string, unknown>;
  }
  return src as Record<string, unknown>;
}

async function loadBase(src: ContextSource | VariantNode[] | undefined, appRoot: string, components: Set<string>): Promise<VariantSpec | undefined> {
  if (!src) return undefined;
  const value: unknown = Array.isArray(src) ? src : await loadContext(src, appRoot);
  const nodes = Array.isArray(value) ? value : (value as { nodes?: unknown } | undefined)?.nodes;
  if (!Array.isArray(nodes) || !nodes.length) fail("base must be { nodes: [{ component, props }] } (or the nodes array) with at least one node.");
  for (const n of nodes as VariantNode[]) {
    if (!components.has(n?.component)) fail(`base uses "${n?.component}", which is not in the zone's components={…}.`);
  }
  return { nodes: (nodes as VariantNode[]).map((n) => ({ component: n.component, props: n.props ?? {} })) };
}

async function snapshot(appUrl: string, route: string, zoneId: string, viewport: { width: number; height: number }) {
  let browser;
  try {
    // System Chrome: the bundled Chromium download is not needed.
    browser = await chromium.launch({ channel: "chrome" });
  } catch (err) {
    fail(`Couldn't open Chrome (playwright channel "chrome"). Is Google Chrome installed?\n  ${String(err).split("\n")[0]}`);
  }
  try {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const url = new URL(route, appUrl);
    // Always snapshot the original UI, without logging an exposure.
    url.searchParams.set("morph_preview", "original");
    try {
      await page.goto(url.href, { waitUntil: "load", timeout: 30_000 });
    } catch (err) {
      fail(`Couldn't open the app at ${url.href}. Is it running?\n  ${String(err).split("\n")[0]}`);
    }
    const sel = `[data-morph-zone="${zoneId}"]`;
    try {
      await page.waitForSelector(sel, { state: "attached", timeout: 15_000 });
    } catch {
      fail(`Couldn't find ${sel} at ${url.href}. Does the page render <MorphZone id="${zoneId}">?`);
    }
    await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
    const { html, rect } = await page.$eval(sel, (el) => {
      const own = el.getBoundingClientRect();
      // display: contents has no box: use the union of the children's boxes.
      let r = { x: own.x, y: own.y, w: own.width, h: own.height };
      if (!own.width || !own.height) {
        const boxes = [...el.querySelectorAll("*")]
          .filter((n) => n.parentElement === el || getComputedStyle(n.parentElement!).display === "contents")
          .map((n) => n.getBoundingClientRect())
          .filter((b) => b.width && b.height);
        if (boxes.length) {
          const x = Math.min(...boxes.map((b) => b.left));
          const y = Math.min(...boxes.map((b) => b.top));
          r = { x, y, w: Math.max(...boxes.map((b) => b.right)) - x, h: Math.max(...boxes.map((b) => b.bottom)) - y };
        }
      }
      return { html: el.outerHTML, rect: { x: r.x + scrollX, y: r.y + scrollY, w: r.w, h: r.h } };
    });
    let screenshot: string | undefined;
    let size: string | undefined;
    let box: ZoneRegistration["rect"];
    if (rect.w > 0 && rect.h > 0) {
      // Document coordinates at this viewport width: the dashboard crops a live iframe to this box.
      box = {
        x: Math.max(0, Math.round(rect.x)),
        y: Math.max(0, Math.round(rect.y)),
        width: Math.round(Math.min(rect.w, viewport.width)),
        height: Math.round(rect.h),
        viewportWidth: viewport.width,
      };
      const clip = { x: Math.max(0, rect.x), y: Math.max(0, rect.y), width: Math.min(rect.w, viewport.width), height: rect.h };
      const png = await page.screenshot({ clip, fullPage: true, type: "png" });
      screenshot = `data:image/png;base64,${png.toString("base64")}`;
      size = `${Math.round(clip.width)}×${Math.round(clip.height)}`;
    }
    return { html, screenshot, size, rect: box };
  } finally {
    await browser.close();
  }
}

/** `npm run` does not load env files, so read MORPH_* from the shell first, then `.env.local`, then `.env`. */
function envVar(appRoot: string, name: string): string | undefined {
  if (process.env[name]) return process.env[name];
  for (const file of [".env.local", ".env"]) {
    const p = path.join(appRoot, file);
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, "utf8").match(new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=\\s*["']?([^"'\\s#]+)`, "m"));
    if (m) return m[1];
  }
  return undefined;
}

async function scan(opts: Record<string, string>) {
  const appRoot = path.resolve(opts.cwd ?? process.cwd());
  const configPath = path.join(appRoot, "morph.config.json");
  const config: MorphConfig = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")) : {};
  const appUrl = (opts.app ?? config.app ?? "http://localhost:3000").replace(/\/$/, "");
  const service = (opts.service ?? config.service ?? envVar(appRoot, "MORPH_URL") ?? "http://localhost:4000").replace(/\/$/, "");
  const key = opts.key ?? envVar(appRoot, "MORPH_KEY");
  const viewport = config.viewport ?? { width: 1440, height: 900 };

  console.log(c.bold("UI Labs scan") + c.dim(`  ·  app ${appUrl}  ·  service ${service}`));
  if (!key) fail(`Missing your UI Labs key. Copy it from ${service}/app/connect and add MORPH_KEY=mk_… to .env.local.`);
  const zones = scanSource(appRoot, config.src ?? "src");
  if (!zones.length) fail(`Couldn't find any <MorphZone> in ${path.join(appRoot, config.src ?? "src")}.`);
  console.log(c.dim(`Found ${zones.length} zone${zones.length === 1 ? "" : "s"}: ${zones.map((z) => `${z.zoneId} (${z.file})`).join(", ")}`));

  let failed = 0;
  for (const z of zones) {
    for (const w of z.warnings) console.log(c.yellow(`  ! ${w}`));
    const zc = config.zones?.[z.zoneId] ?? {};
    const route = zc.route ?? "/";
    const context = await loadContext(zc.context ?? config.context, appRoot);
    const base = await loadBase(zc.base, appRoot, new Set(z.components.map((x) => x.name)));
    console.log(c.dim(`  · ${z.zoneId}: ${z.components.map((x) => `${x.name} ← ${x.file}`).join(", ") || "no components"}`));
    if (!base) {
      console.log(c.yellow(`  ! ${z.zoneId} has no base in morph.config.json: each variant will replace the whole zone. Add zones.${z.zoneId}.base so variants reorder and edit the original instead.`));
    }
    const snap = await snapshot(appUrl, route, z.zoneId, viewport);
    const reg: ZoneRegistration = {
      zoneId: z.zoneId,
      appUrl,
      route,
      components: z.components,
      html: snap.html,
      screenshot: snap.screenshot,
      rect: snap.rect,
      context,
      base,
    };
    let res: Response;
    try {
      res = await fetch(`${service}/api/zones`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify(reg),
      });
    } catch (err) {
      fail(`Couldn't reach UI Labs at ${service}. Is the service running? (npm run dev at the repo root)\n  ${String((err as Error).cause ?? err)}`);
    }
    if (!res.ok) {
      failed++;
      const body = (await res.text()).slice(0, 300);
      console.error(
        c.red(`✗ Zone ${z.zoneId}: UI Labs responded ${res.status} to POST /api/zones`) +
          (res.status === 404 ? c.dim(" (does the service have /api/zones yet?)") : "") +
          (res.status === 401 ? c.dim(` (check MORPH_KEY: copy it from ${service}/app/connect)`) : "") +
          (body ? `\n  ${c.dim(body)}` : ""),
      );
      continue;
    }
    const n = z.components.length;
    const parts = [`${n} component${n === 1 ? "" : "s"}`, snap.size ? `screenshot ${snap.size}` : "no screenshot"];
    if (context) parts.push("context ✓");
    if (base) parts.push(`base ${base.nodes.length} section${base.nodes.length === 1 ? "" : "s"} ✓`);
    console.log(
      c.green(`✓ Zone ${z.zoneId}: `) + parts.join(" · ") + ` · sent to UI Labs → open ${c.bold(`${service}/app/zones/${encodeURIComponent(z.zoneId)}`)}`,
    );
  }
  // Exit explicitly: the tsx loader used for context/base scripts keeps the event loop alive.
  process.exit(failed ? 1 : 0);
}

const { cmd, opts } = parseArgs(process.argv.slice(2));
if (cmd === "scan") await scan(opts);
else {
  console.log(`Usage: morph scan [--app http://localhost:3000] [--service http://localhost:4000] [--key mk_…] [--cwd .]\n  The key comes from MORPH_KEY (environment, .env.local or .env).`);
  process.exit(cmd && cmd !== "help" && cmd !== "--help" ? 1 : 0);
}
