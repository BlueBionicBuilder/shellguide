// SPDX-License-Identifier: MIT
import assert from "node:assert/strict";
import { Script } from "node:vm";
import { build, literal } from "../scripts/build.mjs";
import { read } from "../scripts/catalog.mjs";
import { renderPage } from "../src/offline.mjs";

const html = read("index.html");
assert(build() === html, "Stale index.html. Run node scripts/build.mjs and commit the result.");
const chunks = html.split("<script>");
assert.equal(chunks.length, 2, "Expected one embedded program");
const [header, body] = chunks;
const script = body.split("</script>")[0];
new Script(script); // compile without running the program or examples
assert.doesNotMatch(header, /<script[^>]*src=|<link[^>]*stylesheet|@import\s|<iframe/i);
assert(script.includes("const exportHeader = " + literal(header) + ";"));
assert(renderPage(header, script) === html, "Offline export drifted from the built page");
for (const name of ["LICENSE", "licenses/Lucide.txt", "licenses/CC-BY-4.0.txt"]) {
  assert(script.includes(literal(read(name))), "Missing bundled license for " + name);
}
const hostile = "</script><b>literal text</b>";
assert(!literal(hostile).includes("<"));
assert.equal(JSON.parse(literal(hostile)), hostile);
assert(!html.includes("<!-- APP -->"));
assert(!html.includes("/* STYLES */"));
console.log(
  "PASS reproducible HTML, script syntax, license notices, offline export and catalog escaping",
);

// Exercise the actual built script with minimal in-memory UI stubs. No DOM
// parser, clipboard, network or shell is used. Catalog entries stay strings.
const elements = new Map();
function element(key) {
  if (!elements.has(key)) {
    elements.set(key, {
      value: "",
      innerHTML: "",
      selectedIndex: 0,
      options: [{}],
      classList: { toggle() {} },
      getContext: () => ({
        fillRect() {},
        createLinearGradient: () => ({ addColorStop() {} }),
      }),
    });
  }
  return elements.get(key);
}
const mock = {
  document: {
    currentScript: { textContent: script },
    querySelector: element,
    querySelectorAll: () => [],
  },
  matchMedia: () => ({ addEventListener() {} }),
};
const verify = new Script(
  script + "\n;({db, lineView, inspect, exportCopy:renderPage(exportHeader,appScript)})",
);
const app = verify.runInNewContext(mock, { timeout: 15000 });
assert(app.exportCopy === html);
assert.match(element("#cards").innerHTML, /ls -la/);
assert.match(element("#cards").innerHTML, /<mark>/);
element("#q").value = "check disk space";
element("#q").oninput();
assert.match(element("#cards").innerHTML, /df -h/);
let count = 0;
for (const [i, entry] of app.db.entries()) {
  for (const [j, [label, line]] of entry[5].entries()) {
    const status = app.inspect(label, line);
    const card = app.lineView(i, j);
    const detail = app.lineView(i, j, true);
    assert(card && detail);
    assert.equal(card.includes('onclick="copyExample(this)"'), !!status.direct);
    assert.equal(detail.includes('onclick="copyExample(this)"'), !status.noCopy);
    count++;
  }
}
console.log("PASS startup, search rendering and copy controls for", count, "catalog items");
