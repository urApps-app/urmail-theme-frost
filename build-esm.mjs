import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function loadEsbuild() {
  const candidates = [
    "esbuild",
    path.resolve(__dirname, "../../urmail/web/node_modules/esbuild"),
  ];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    "esbuild not found. Install it with `npm install --no-save esbuild` or ensure ../../urmail/web/node_modules/esbuild exists.",
  );
}

const esbuild = loadEsbuild();

const RUNTIME_EXTERNALS = new Set([
  "react",
  "react-dom",
  "react/jsx-runtime",
  "@urmail/sdk",
  "@urmail/sdk/apps",
  "@urmail/hooks",
  "@urmail/ui",
  "@urmail/i18n",
]);

const urmailRuntimeExternalsPlugin = {
  name: "urmail-runtime-externals",
  setup(build) {
    build.onResolve({ filter: /.*/ }, (args) => {
      if (RUNTIME_EXTERNALS.has(args.path)) {
        return {
          path: args.path,
          namespace: "urmail-runtime",
        };
      }
      return undefined;
    });

    build.onLoad({ filter: /.*/, namespace: "urmail-runtime" }, (args) => {
      const id = JSON.stringify(args.path);
      return {
        contents: [
          `const runtime = globalThis.__URMAIL_RUNTIME__;`,
          `if (!runtime || !runtime[${id}]) {`,
          `  throw new Error("urMail runtime module not registered: " + ${id});`,
          `}`,
          `module.exports = runtime[${id}];`,
        ].join("\n"),
        loader: "js",
      };
    });
  },
};

await esbuild.build({
  entryPoints: [path.resolve(__dirname, "src/theme.tsx")],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  outfile: path.resolve(__dirname, "dist/theme.mjs"),
  plugins: [urmailRuntimeExternalsPlugin],
});
