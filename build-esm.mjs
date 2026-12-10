import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function loadEsbuild() {
  try {
    return require("esbuild");
  } catch {
    throw new Error(
      "esbuild not found. Run `npm install` in themes/frost before building.",
    );
  }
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
