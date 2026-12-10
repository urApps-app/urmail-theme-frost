// Frost static validation (runs in CI via `make validate`, no urmail core needed).
// The authoritative checks are performed by the core at `urmailctl theme pack` /
// install time (theme manifest parser + CSS sanitizer); this script catches the
// common mistakes early and keeps version numbers consistent.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const readJSON = (p) => JSON.parse(read(p));
const errors = [];
const check = (cond, msg) => {
  if (!cond) errors.push(msg);
};

const SCOPE = '[data-urmail-skin="active"]';
const manifest = readJSON("manifest.json");

// --- manifest -------------------------------------------------------------
check(manifest.schema_version === 2, "manifest.schema_version must be 2");
check(manifest.kind === "theme", 'manifest.kind must be "theme"');
check(manifest.id === "frost", 'manifest.id must be "frost"');
check(manifest.compatibility?.ui_contract === 1, "compatibility.ui_contract must be 1");
for (const legacy of [
  "theme_type",
  "entry",
  "supported_ui_slots",
  "supported_capabilities",
]) {
  check(!(legacy in manifest), `manifest must not declare removed field "${legacy}"`);
}
check(manifest.frontend?.entry === "dist/theme.mjs", "frontend.entry must be dist/theme.mjs");
check(manifest.i18n?.textdomain === "theme:frost", 'i18n.textdomain must be "theme:frost"');
for (const s of manifest.stylesheets ?? []) {
  check(fs.existsSync(path.join(root, s)), `stylesheet ${s} is missing`);
}
check(
  (manifest.stylesheets ?? []).includes("assets/theme.css"),
  "stylesheets must include assets/theme.css",
);

// --- version consistency ----------------------------------------------------
const pkg = readJSON("package.json");
const lock = readJSON("package-lock.json");
check(pkg.version === manifest.version, `package.json version ${pkg.version} != manifest ${manifest.version}`);
check(lock.version === manifest.version, `package-lock.json version ${lock.version} != manifest ${manifest.version}`);
check(lock.packages?.[""]?.version === manifest.version, "package-lock.json root package version mismatch");
check(read("README.md").includes(`**${manifest.version}**`) || read("README.md").includes(`\`${manifest.version}\``), `README.md must mention version ${manifest.version}`);

// --- tokens / i18n / assets -------------------------------------------------
readJSON("tokens.json");
const zh = readJSON("i18n/zh-CN.json");
const en = readJSON("i18n/en.json");
check(
  JSON.stringify(Object.keys(zh).sort()) === JSON.stringify(Object.keys(en).sort()),
  "i18n/zh-CN.json and i18n/en.json must have identical keys",
);
check(Object.keys(zh).every((k) => k.startsWith("theme.frost.")), 'i18n keys must start with "theme.frost."');
check(fs.existsSync(path.join(root, "preview.png")), "preview.png is missing");
check(fs.existsSync(path.join(root, "dist/theme.mjs")), "dist/theme.mjs is missing (run `make build`)");
for (const p of ["manifest.json", "tokens.json", "assets/theme.css"]) {
  check(!read(p).includes("--vellum-"), `${p} must not reference legacy --vellum-* tokens`);
}

// --- CSS: scope + forbidden constructs (mirror of the core sanitizer's intent) ---
const css = read("assets/theme.css").replace(/\/\*[\s\S]*?\*\//g, " ");
check(!/@import|@namespace/i.test(css), "@import/@namespace are forbidden");
for (const m of css.matchAll(/url\(\s*(['"]?)([^)'"]*)\1\s*\)/gi)) {
  const u = m[2].trim();
  check(
    u === "" || u.startsWith("#") || /^data:(font|image)\//i.test(u) || !/^([a-z][a-z0-9+.-]*:|\/|\\)/i.test(u),
    `external or absolute url(${u}) is forbidden`,
  );
}
check(!/\[data-slot|\.(?:text|bg|border|flex|grid)-[a-z]/.test(css), "CSS must not target core internals (data-slot / utility classes)");

function splitTopLevel(text, sep) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    if (ch === sep && depth === 0) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts;
}

// Selector scoping: walk braces, check the prelude of every style rule (not keyframes).
const stack = [];
let prelude = "";
for (const ch of css) {
  if (ch === "{") {
    const sel = prelude.trim();
    if (sel.startsWith("@")) {
      stack.push(/^@(-webkit-|-moz-)?keyframes/.test(sel) ? "keyframes" : "at");
    } else {
      if (stack[stack.length - 1] !== "keyframes") {
        for (const part of splitTopLevel(sel, ",")) {
          const first = part.trim().split(/[\s>+~]/)[0];
          check(
            first.includes(SCOPE),
            `selector "${part.trim()}" must start with ${SCOPE} (or :root${SCOPE})`,
          );
        }
      }
      stack.push("rule");
    }
    prelude = "";
  } else if (ch === "}") {
    stack.pop();
    prelude = "";
  } else if (ch === ";") {
    prelude = "";
  } else {
    prelude += ch;
  }
}

if (errors.length) {
  console.error("frost validation failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`frost ${manifest.version}: manifest v2, ui_contract 1, CSS scope, i18n, ESM bundle validated`);
