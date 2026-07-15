import * as esbuild from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const watch = process.argv.includes("--watch");
const supabaseFunctionsUrl = process.env.SQUEEZIFY_SUPABASE_FUNCTIONS_URL ?? "";

const define = {
  __SQUEEZIFY_SUPABASE_FUNCTIONS_URL__: JSON.stringify(supabaseFunctionsUrl),
};

const mainOptions = {
  entryPoints: [resolve(root, "src/main.ts")],
  outfile: resolve(root, "dist/main.js"),
  bundle: true,
  target: "es2020",
  platform: "neutral",
  format: "iife",
  sourcemap: true,
  define,
};

const uiOptions = {
  entryPoints: [resolve(root, "src/ui.ts")],
  outfile: resolve(root, "dist/ui.js"),
  bundle: true,
  target: "es2020",
  platform: "browser",
  format: "iife",
  sourcemap: false,
  define,
};

async function writeUiHtml() {
  const [template, script] = await Promise.all([
    readFile(resolve(root, "src/ui.html"), "utf8"),
    readFile(resolve(root, "dist/ui.js"), "utf8"),
  ]);
  await writeFile(
    resolve(root, "dist/ui.html"),
    template.replace("<!-- UI_SCRIPT -->", `<script>\n${script}\n</script>`),
  );
}

export async function buildOnce() {
  await mkdir(resolve(root, "dist"), { recursive: true });
  await Promise.all([esbuild.build(mainOptions), esbuild.build(uiOptions)]);
  await writeUiHtml();
}

const isCliRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCliRun && watch) {
  await mkdir(resolve(root, "dist"), { recursive: true });
  const mainContext = await esbuild.context(mainOptions);
  const uiContext = await esbuild.context({
    ...uiOptions,
    plugins: [
      {
        name: "write-ui-html",
        setup(build) {
          build.onEnd(async (result) => {
            if (result.errors.length === 0) {
              await writeUiHtml();
              console.log("rebuilt ui.html");
            }
          });
        },
      },
    ],
  });
  await Promise.all([mainContext.watch(), uiContext.watch()]);
  await buildOnce();
  console.log("watching...");
} else if (isCliRun) {
  await buildOnce();
  console.log("built Squeezify");
}
