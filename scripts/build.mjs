// SPDX-License-Identifier: MIT
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { loadCatalog, read, root } from "./catalog.mjs";
import { createEngine } from "../src/engine.mjs";
import { renderPage } from "../src/offline.mjs";

// A literal '<' from catalog text must never be able to close the inline script.
export const literal = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");

export function build() {
  const { db, categories, icons } = loadCatalog();
  const { version } = JSON.parse(read("package.json"));
  const licenses = {
    app: read("LICENSE"),
    catalog: read("licenses/CC-BY-4.0.txt"),
    icons: read("licenses/Lucide.txt"),
  };
  const shell = read("src/shell.html");
  const parts = shell.split("<!-- APP -->");
  assert(parts.length === 2 && parts[0].includes("/* STYLES */"), "Invalid shell template");
  const head = parts[0].replace("/* STYLES */", () => read("src/styles.css"));
  const script = [
    "",
    "// Shellguide " + version + " | App MIT | Catalog CC BY 4.0 | Icons ISC and MIT",
    "const version = " + literal(version) + ";",
    "const licenses = " + literal(licenses) + ";",
    "const exportHeader = " + literal(head) + ";",
    "const [categories,db,icons] = " + literal([categories, db, icons]) + ";",
    createEngine.toString(),
    renderPage.toString(),
    read("src/illustration.js"),
    read("src/app.js"),
  ].join("\n");
  assert(!/<\/script\b/i.test(script), "Unescaped closing script tag");
  return renderPage(head, script);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("index.html", root), build());
  console.log("Built index.html");
}
