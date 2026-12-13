// Finds <MorphZone> usages in the app source and resolves their components
// (file, JSDoc, props type) with a small tokenizer-aware scanner (no TS compiler needed).
import fs from "node:fs";
import path from "node:path";
import type { ZoneComponent } from "@alejorrojas/morph";

export interface FoundZone {
  zoneId: string;
  /** File that uses <MorphZone>, relative to the app root. */
  file: string;
  components: ZoneComponent[];
  warnings: string[];
}

const EXTS = [".tsx", ".ts", ".jsx", ".js"];

export function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx|jsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

/** Index of the bracket that closes the one at `open` (skips strings, templates and comments). */
export function matchBracket(src: string, open: number): number {
  const pairs: Record<string, string> = { "{": "}", "(": ")", "[": "]", "<": ">" };
  const stack: string[] = [];
  for (let i = open; i < src.length; i++) {
    const c = src[i]!;
    if (c === "/" && src[i + 1] === "/") {
      i = src.indexOf("\n", i);
      if (i < 0) return -1;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      i = src.indexOf("*/", i + 2) + 1;
      if (i <= 0) return -1;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === "\\") i++;
      continue;
    }
    const opener = src[open]!;
    if (c === opener || (c in pairs && c !== "<")) stack.push(pairs[c]!);
    else if (stack.length && c === stack[stack.length - 1]) {
      stack.pop();
      if (!stack.length) return i;
    }
  }
  return -1;
}

/** The opening tag `<MorphZone ...>` starting at `start` (handles `>` inside `{...}` attributes). */
function openingTag(src: string, start: number): string {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    const c = src[i]!;
    if (c === '"' || c === "'") {
      if (depth === 0) {
        for (i++; i < src.length && src[i] !== c; i++);
        continue;
      }
    }
    if (c === "{") {
      const end = matchBracket(src, i);
      if (end < 0) return src.slice(start);
      i = end;
      continue;
    }
    if (c === ">") return src.slice(start, i + 1);
  }
  return src.slice(start);
}

function attr(tag: string, name: string): string | undefined {
  const re = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{\\s*["'\`]([^"'\`]*)["'\`]\\s*\\})`);
  const m = tag.match(re);
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
}

/** `components={{ A, B: C }}` → [{ key: "A", local: "A" }, { key: "B", local: "C" }] */
function componentEntries(tag: string): { key: string; local: string }[] {
  const m = tag.match(/\scomponents\s*=\s*\{/);
  if (!m || m.index === undefined) return [];
  const outerOpen = m.index + m[0].length - 1;
  const outerClose = matchBracket(tag, outerOpen);
  const inner = tag.slice(outerOpen + 1, outerClose).trim();
  if (!inner.startsWith("{")) return [];
  const body = inner.slice(1, matchBracket(inner, 0));
  return body
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const [k, v] = s.split(":").map((x) => x.trim());
      return { key: k!.replace(/["']/g, ""), local: (v ?? k)! };
    })
    .filter((e) => /^[A-Za-z_$][\w$]*$/.test(e.local));
}

type ImportRef = { spec: string; imported: string };

function parseImports(src: string): Map<string, ImportRef> {
  const map = new Map<string, ImportRef>();
  const re = /import\s+(?!type\s)([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  for (const m of src.matchAll(re)) {
    const clause = m[1]!.trim();
    const spec = m[2]!;
    const named = clause.match(/\{([\s\S]*)\}/);
    const def = clause.replace(/\{[\s\S]*\}/, "").replace(/,/g, "").trim();
    if (def && /^[\w$]+$/.test(def)) map.set(def, { spec, imported: "default" });
    if (named) {
      for (const part of named[1]!.split(",")) {
        const p = part.trim().replace(/^type\s+/, "");
        if (!p) continue;
        const [imp, local] = p.split(/\s+as\s+/).map((x) => x.trim());
        map.set(local ?? imp!, { spec, imported: imp! });
      }
    }
  }
  return map;
}

export interface Aliases {
  /** e.g. { "@/": "/abs/app/src/" } from tsconfig `paths`. */
  [prefix: string]: string;
}

export function readAliases(appRoot: string): Aliases {
  const aliases: Aliases = {};
  try {
    const raw = fs.readFileSync(path.join(appRoot, "tsconfig.json"), "utf8");
    // tsconfig allows comments and trailing commas.
    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      json = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"));
    }
    const base = path.resolve(appRoot, json.compilerOptions?.baseUrl ?? ".");
    for (const [k, v] of Object.entries<string[]>(json.compilerOptions?.paths ?? {})) {
      if (k.endsWith("/*") && v[0]?.endsWith("/*")) aliases[k.slice(0, -1)] = path.resolve(base, v[0].slice(0, -1)) + path.sep;
    }
  } catch {
    /* no tsconfig: only relative imports */
  }
  return aliases;
}

function resolveModule(fromFile: string, spec: string, aliases: Aliases): string | undefined {
  let base: string | undefined;
  if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  else for (const [prefix, dir] of Object.entries(aliases)) if (spec.startsWith(prefix)) base = dir + spec.slice(prefix.length);
  if (!base) return undefined;
  const candidates = [base, ...EXTS.map((e) => base + e), ...EXTS.map((e) => path.join(base!, "index" + e))];
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
}

/** JSDoc block that ends right before `index` (only whitespace/`export`/`default` between). */
function jsdocBefore(src: string, index: number): string | undefined {
  const before = src.slice(0, index);
  const m = before.match(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*$/);
  if (!m) return undefined;
  return m[1]!
    .split("\n")
    .map((l) => l.replace(/^\s*\*\s?/, "").trimEnd())
    .join("\n")
    .trim();
}

/** Text of a local `type Name = ...` or `interface Name {...}`. */
function localType(src: string, name: string): string | undefined {
  const t = new RegExp(`(?:export\\s+)?type\\s+${name}\\s*(?:<[^=]*>)?\\s*=\\s*`).exec(src);
  if (t) {
    let i = t.index + t[0].length;
    const start = i;
    // Read until the `;` or newline at depth 0.
    for (; i < src.length; i++) {
      const c = src[i]!;
      if ("{([".includes(c)) {
        const end = matchBracket(src, i);
        if (end < 0) break;
        i = end;
        continue;
      }
      if (c === ";") break;
      if (c === "\n" && !/[|&=,]\s*$/.test(src.slice(start, i)) && !/^\s*[|&]/.test(src.slice(i + 1))) break;
    }
    return src.slice(start, i).trim();
  }
  const it = new RegExp(`(?:export\\s+)?interface\\s+${name}\\b[^{]*`).exec(src);
  if (it) {
    const open = it.index + it[0].length;
    return src.slice(open, matchBracket(src, open) + 1).trim();
  }
  return undefined;
}

/** Local type names referenced by `text` that are declared in `src` (one level), to inline next to the props. */
function referencedTypes(src: string, text: string, skip: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\b([A-Z][\w$]*)\b/g)) {
    const n = m[1]!;
    if (n === skip || out.some((o) => o.startsWith(`type ${n} `))) continue;
    const body = localType(src, n);
    if (body) out.push(`type ${n} = ${body};`);
  }
  return out;
}

/** Declaration of component `name` (or the default export) in `src`: index and parameter type. */
function findComponent(src: string, name: string, isDefault: boolean) {
  const patterns: RegExp[] = [];
  if (isDefault) {
    patterns.push(/export\s+default\s+(?:async\s+)?function\s*([\w$]*)\s*\(/);
    const alias = src.match(/export\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/m);
    if (alias) name = alias[1]!;
  }
  patterns.push(
    new RegExp(`(?:export\\s+)?(?:default\\s+)?(?:async\\s+)?function\\s+${name}\\s*\\(`),
    new RegExp(`(?:export\\s+)?const\\s+${name}\\s*(?::[^=]+)?=\\s*(?:async\\s*)?\\(`),
  );
  for (const re of patterns) {
    const m = re.exec(src);
    if (!m) continue;
    const parenOpen = m.index + m[0].length - 1;
    const parenClose = matchBracket(src, parenOpen);
    const params = src.slice(parenOpen + 1, parenClose);
    return { index: m.index, params, name: m[1] || name };
  }
  return undefined;
}

/** Props type text from the first parameter: `{...}: XProps` or `{...}: { inline }`. */
function propsText(src: string, params: string): { props: string; typeName?: string } {
  let i = 0;
  const trimmed = params.trimStart();
  i = params.length - trimmed.length;
  if (params[i] === "{") i = matchBracket(params, i) + 1;
  else while (i < params.length && /[\w$]/.test(params[i]!)) i++;
  const colon = params.indexOf(":", i);
  if (colon < 0) return { props: "{}" };
  let type = params.slice(colon + 1).trim();
  // Only the first parameter.
  if (type.startsWith("{")) type = type.slice(0, matchBracket(type, 0) + 1);
  else type = type.split(/[,=]/)[0]!.trim();
  const named = type.match(/^(?:Readonly<)?([A-Z][\w$]*)>?$/);
  if (named) {
    const body = localType(src, named[1]!);
    if (body) return { props: body, typeName: named[1] };
  }
  return { props: type };
}

export function scanSource(appRoot: string, srcDir = "src"): FoundZone[] {
  const aliases = readAliases(appRoot);
  const zones: FoundZone[] = [];
  for (const file of walk(path.join(appRoot, srcDir))) {
    const src = fs.readFileSync(file, "utf8");
    if (!src.includes("<MorphZone")) continue;
    const imports = parseImports(src);
    for (const m of src.matchAll(/<MorphZone\b/g)) {
      const tag = openingTag(src, m.index!);
      const zoneId = attr(tag, "id");
      const warnings: string[] = [];
      if (!zoneId) {
        warnings.push(`<MorphZone> without a literal id in ${path.relative(appRoot, file)}`);
        continue;
      }
      const components: ZoneComponent[] = [];
      for (const { key, local } of componentEntries(tag)) {
        const imp = imports.get(local);
        const compFile = imp ? resolveModule(file, imp.spec, aliases) : file;
        if (!compFile) {
          warnings.push(`couldn't resolve ${local} (${imp?.spec})`);
          components.push({ name: key, file: imp?.spec ?? "?", props: "{}" });
          continue;
        }
        const csrc = fs.readFileSync(compFile, "utf8");
        const decl = findComponent(csrc, imp?.imported === "default" ? local : (imp?.imported ?? local), imp?.imported === "default");
        if (!decl) {
          warnings.push(`couldn't find the declaration of ${local} in ${path.relative(appRoot, compFile)}`);
          components.push({ name: key, file: path.relative(appRoot, compFile), props: "{}" });
          continue;
        }
        const { props, typeName } = propsText(csrc, decl.params);
        const extra = referencedTypes(csrc, props, typeName ?? "");
        components.push({
          name: key,
          file: path.relative(appRoot, compFile),
          description: jsdocBefore(csrc, decl.index),
          props: extra.length ? `${props}\n\n// where\n${extra.join("\n")}` : props,
        });
      }
      zones.push({ zoneId, file: path.relative(appRoot, file), components, warnings });
    }
  }
  return zones;
}
