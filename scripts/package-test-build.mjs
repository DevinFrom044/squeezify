import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildOnce } from "./build.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageDir = resolve(root, "release/squeezify-test-package");

async function packageTestBuild() {
  await buildOnce();
  await rm(packageDir, { force: true, recursive: true });
  await mkdir(resolve(packageDir, "dist"), { recursive: true });

  await Promise.all([
    cp(resolve(root, "manifest.json"), resolve(packageDir, "manifest.json")),
    cp(resolve(root, "dist/main.js"), resolve(packageDir, "dist/main.js")),
    cp(resolve(root, "dist/main.js.map"), resolve(packageDir, "dist/main.js.map")),
    cp(resolve(root, "dist/ui.html"), resolve(packageDir, "dist/ui.html")),
  ]);

  const handoff = await readFile(resolve(root, "docs/testing-handoff.md"), "utf8");
  await writeFile(resolve(packageDir, "README.md"), handoff);

  const metadata = [
    "Squeezify test package",
    `Created: ${new Date().toISOString()}`,
    "Import manifest.json from this folder as a Figma development plugin.",
    "",
  ].join("\n");
  await writeFile(resolve(packageDir, "PACKAGE.txt"), metadata);

  console.log(`packaged Squeezify test build at ${packageDir}`);
}

await packageTestBuild();
