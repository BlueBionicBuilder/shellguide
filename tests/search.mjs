// SPDX-License-Identifier: MIT
// Catalog examples are data. This suite never sends them to a shell.
import assert from "node:assert/strict";
import { loadCatalog } from "../scripts/catalog.mjs";
import { createEngine } from "../src/engine.mjs";
const { categories, db } = loadCatalog();
const { search, inspect, byName, tasks } = createEngine(categories, db);
assert.equal(db.length, byName.size);
assert(db.length >= 6427);
const queries = {
  "where am I": "pwd",
  "which folder am I in": "pwd",
  "current directory": "pwd",
  "go home": "cd",
  "how big is this folder": "du",
  "free memory": "free",
  "check disk space": "df",
  "how much space do I have left": "df",
  "what’s taking up space": "du",
  "ls -la": "ls",
  "$ df -h": "df",
  "cd ..": "cd",
  "which version of Linux am I running": "lsb_release",
  "which linux distro am i using": "lsb_release",
  "find my IP": "ip",
  "list files": "ls",
  "find large files": "find",
  "where is my file": "find",
  "show hidden files": "ls",
  "find text in a file": "grep",
  "connect to Wi-Fi": "nmcli",
  "check my wifi signal": "nmcli",
  "list USB devices": "lsusb",
  "list available drives": "lsblk",
  "who am i": "whoami",
  "see battery percentage": "acpi",
  "how to reboot": "reboot",
  "how to change permissions": "chmod",
  "make a file executable": "chmod",
  "create new folder": "mkdir",
  "create empty file": "touch",
  "rename a file": "mv",
  "delete a file": "rm",
  "delete a folder": "trash",
  "delete an empty folder": "rmdir",
  "zip a folder": "zip",
  "copy a folder": "cp",
  "git status": "git status",
  "ip a": "ip",
  "apt-get": "apt-get",
  "install a program": "apt install",
  "list installed apps": "apt",
  "install software on Fedora": "dnf",
  "how do i update linux mint": "apt upgrade",
  "uninstall a program": "apt remove",
  "list users": "getent",
  poweroff: "poweroff",
  "change directory": "cd",
  "start a service": "systemctl start",
  "stop a service": "systemctl stop",
  "search for text in a file": "grep",
  "running programs": "ps",
  "my computer is slow": "top",
  "view a text file": "cat",
  "how to see what ports are open": "ss",
  "list running services": "systemctl",
  shutdown: "shutdown",
  "list drives": "lsblk",
  "clear terminal": "clear",
  "command history": "history",
  disk: "df",
  "network speed": "speedtest-rs",
  "chmod +x": "chmod",
  "apt install": "apt install",
  "go up a folder": "cd",
  "how to find my current ip": "ip",
  "which folder am i in": "pwd",
  "ls -l": "ls",
  "ls -lh": "ls",
};
const failures = [];
for (const [q, n] of Object.entries(queries)) {
  const name = db[search(q).res[0]?.[0]]?.[0];
  if (name !== n) failures.push([q, n, name]);
}
assert.deepEqual(failures, []);
assert.equal(search("delte file").suggestion, "delete file");
assert.equal(search("df -h", { cat: 0, sub: 2 }).res.length, 0);
assert.deepEqual(
  search("", { cat: -2, saved: ["pwd"] }).res.map(([i]) => db[i][0]),
  ["pwd"],
);
assert.deepEqual(
  search("", { cat: -3, recent: ["df", "du"] }).res.map(([i]) => db[i][0]),
  ["df", "du"],
);
for (let [p, n, example] of tasks) {
  assert(byName.has(n), n);
  if (example)
    assert(
      db[byName.get(n)][5].some(([, c]) => c === example),
      n + " lacks " + example,
    );
}
for (let t of ["df -h", "ls -la", "ls -l", "ip a", "cd ..", "ls -lh", "git status"]) {
  let [i, , j] = search(t).res[0];
  assert.equal(db[i][5][j][1], t);
}
let refs = 0,
  linked = 0,
  total = 0,
  syntax = 0;
for (const [name, d, c, j, , e] of db) {
  assert(categories[c]?.[2][j] && d && name && e.length);
  for (const [label, line] of e) {
    const flags = inspect(label, line);
    total++;
    assert(!(flags.direct && (flags.risk || flags.noCopy || flags.template)));
    if (flags.type === "guide") {
      refs++;
      if (byName.has(flags.target)) linked++;
    }
    if (flags.type === "Syntax" || flags.type === "Keys") {
      syntax++;
      assert(flags.noCopy);
    }
    if (/\S\|\S/.test(line)) assert(flags.noCopy);
  }
}
for (const s of ["ls -la", "ps aux", "df -h", "du -sh .", "lsblk -f"])
  assert(inspect("long format", s).direct);
for (const s of [
  "poweroff",
  "rm -i notes.txt",
  "chown user file",
  "systemctl stop unit",
  "sudo apt install curl",
  "truncate -s 10G path/to/file",
])
  assert(inspect("", s).risk);
for (const s of ["<Tab>", "systemctl start|stop unit", "tldr cd", "file1 file2 ..."])
  assert(inspect("", s).noCopy);
console.log(
  "PASS",
  Object.keys(queries).length,
  "search rankings, exact example selection, typo suggestion, scopes, history and copy rules",
);
console.log({ entries: db.length, total, refs, linked, syntax });
