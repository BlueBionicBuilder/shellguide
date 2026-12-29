// SPDX-License-Identifier: MIT
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

export const root = new URL("../", import.meta.url);
export const read = (file) => readFileSync(new URL(file, root), "utf8").replace(/\r\n/g, "\n");
const json = (file) => JSON.parse(read(file));

function displayText(value, field) {
  assert.equal(typeof value, "string", field + " must contain text");
  assert(value.trim(), field + " cannot be empty");
  assert(
    !/[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/u.test(value),
    field + " contains an invisible control character",
  );
  return value;
}

// Keep the editable data descriptive. Only the generated HTML uses numeric category IDs.
export function loadCatalog() {
  const icons = json("data/icons.json");
  for (const [name, body] of Object.entries(icons)) {
    assert.match(name, /^[a-z0-9-]+$/);
    assert.equal(typeof body, "string");
    // Only the static geometric elements in this icon set are supported.
    const supported =
      /<(?:path|rect|circle|line|polyline)(?:\s+(?:d|x|y|width|height|rx|ry|cx|cy|r|x1|x2|y1|y2|points)="[a-zA-Z0-9., +\-]*")+\s*\/>/g;
    assert.equal(body.replace(supported, "").trim(), "", "Unexpected icon markup in " + name);
  }
  const ids = new Map();
  const categories = json("data/categories.json").map(({ name, icon, topics }, i) => {
    displayText(name, "category");
    assert(!ids.has(name), "Duplicate category " + name);
    ids.set(name, i);
    assert(Object.hasOwn(icons, icon), "Unknown icon " + icon);
    assert(Array.isArray(topics) && topics.length && new Set(topics).size === topics.length);
    topics.forEach((topic) => displayText(topic, "topic"));
    return [name, icon, topics];
  });
  const seen = new Set();
  const db = json("data/commands.json").map(
    ({ name, description, category, topic, keywords, examples }) => {
      displayText(name, "command name");
      assert(!seen.has(name), "Duplicate entry " + name);
      seen.add(name);
      const i = ids.get(category);
      assert(i != null, "Unknown category for " + name);
      const j = categories[i][2].indexOf(topic);
      assert(j >= 0, "Unknown topic for " + name);
      displayText(description, name + " description");
      assert.equal(typeof keywords, "string");
      assert(Array.isArray(examples) && examples.length, "No examples for " + name);
      const entries = examples.map(({ label, command }) => [
        displayText(label, name + " label"),
        displayText(command, name + " example"),
      ]);
      return [name, description, i, j, keywords, entries];
    },
  );
  return { db, categories, icons };
}
