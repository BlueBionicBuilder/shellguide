// SPDX-License-Identifier: MIT
const { search, byName, inspect, priority, sample } = createEngine(categories, db);
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  q = $("#q"),
  dlg = $("dialog"),
  cards = $("#cards"),
  sorter = $("#sort"),
  appScript = document.currentScript.textContent;

art();
const ic = (n) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[n] +
    "</svg>",
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
all("[data-i]").forEach((el) => (el.innerHTML = ic(el.dataset.i)));
const palette = [
  "6844cf eee8ff",
  "147f68 dcf7ed",
  "2c68c8 e4efff",
  "bd661b fff0dd",
  "ac4493 fce6f7",
  "4764ba e3eaff",
];
const special = {
  ls: "folder",
  cd: "folder-open",
  pwd: "terminal",
  mkdir: "folder-plus",
  cp: "files",
  mv: "move-right",
  find: "file-search",
  df: "hard-drive",
};
function tile(i) {
  let [n, , c] = db[i],
    p = priority.indexOf(n),
    [a, b] = palette[(p < 0 ? c : p) % 6].split(" ");
  return (
    '<span class=tile style="--fg:#' +
    a +
    ";--bg:#" +
    b +
    '">' +
    ic(special[n] || categories[c][1]) +
    "</span>"
  );
}

let cat = -1,
  sub = -1,
  limit = 36,
  expanded = -1,
  view = 0,
  timer,
  visible = [],
  suggest = "",
  detailStack = [];
function read(k) {
  try {
    const stored = JSON.parse(localStorage.getItem("sg-" + k));
    return Array.isArray(stored) ? [...new Set(stored.filter((n) => byName.has(n)))] : [];
  } catch {
    return [];
  }
}
let saved = read("saved"),
  recent = read("recent");
function notify(msg) {
  const toast = $("#toast");
  clearTimeout(timer);
  toast.textContent = msg;
  toast.hidden = false;
  timer = setTimeout(() => (toast.hidden = true), 2300);
}
function persist(k, v) {
  try {
    localStorage.setItem("sg-" + k, JSON.stringify(v));
  } catch {
    notify("Browser storage unavailable. Changes last until reload.");
  }
}
function menu(show) {
  $("aside").classList.toggle("open", show);
  $("#shade").hidden = !show;
  $(".mobile button").setAttribute("aria-expanded", String(show));
  $("main").inert = show;
  if (show) $("aside .logo").focus();
}
function nav() {
  function btn(i, label, icon, end = "", j = -1, branch = false) {
    const active = i === cat && (j === sub || branch);
    const id = "nav_" + i + "_" + (branch ? "parent" : j);
    return (
      '<button id="' +
      id +
      '" class="' +
      (active ? "on" : "") +
      '" ' +
      (branch ? 'aria-expanded="' + (expanded === i) + '"' : active ? 'aria-current="true"' : "") +
      ' onclick="go(' +
      i +
      "," +
      j +
      "," +
      branch +
      ')">' +
      (icon ? ic(icon) : "") +
      esc(label) +
      "<small>" +
      end +
      "</small></button>"
    );
  }
  $(".nav").innerHTML =
    btn(-1, "All commands", "layout-grid", db.length.toLocaleString()) +
    btn(-2, "Saved", "bookmark", saved.length) +
    btn(-3, "Recent", "history") +
    "<h4>CATEGORIES</h4>" +
    categories
      .map(
        ([name, icon, kids], i) =>
          btn(i, name, icon, ic(i === expanded ? "chevron-down" : "chevron-right"), -1, true) +
          (expanded === i
            ? "<div class=sub>" +
              btn(i, "All in category", "") +
              kids.map((k, j) => btn(i, k, "", "", j)).join("") +
              "</div>"
            : ""),
      )
      .join("");
}
function go(i, j = -1, branch = false) {
  const previous = document.activeElement?.id;
  const closing = branch && expanded === i;
  if (!closing) {
    cat = i;
    sub = j;
    expanded = i;
    q.value = "";
    sorter.selectedIndex = 0;
    render();
    window.scrollTo(0, 0);
  } else expanded = -1;
  nav();
  if (!branch) {
    menu(false);
    if (matchMedia("(max-width:930px)").matches) $(".mobile button").focus();
  }
  if (previous) document.getElementById(previous)?.focus({ preventScroll: true });
}
function broaden() {
  const term = q.value;
  cat = -1;
  sub = -1;
  expanded = -1;
  nav();
  field(term);
}
function field(text) {
  q.value = text;
  sorter.selectedIndex = 0;
  render();
  q.focus();
}
function mark(i) {
  const n = db[i][0],
    yes = saved.includes(n);
  return (
    '<button class="mark end ' +
    (yes ? "saved" : "") +
    '" aria-label="' +
    (yes ? "Unsave " : "Save ") +
    esc(n) +
    '" aria-pressed="' +
    yes +
    '" onclick="save(' +
    i +
    ')">' +
    ic("bookmark") +
    "</button>"
  );
}
function save(i) {
  const n = db[i][0],
    remove = saved.includes(n);
  const old = visible.findIndex((v) => v[0] === i);
  saved = remove ? saved.filter((x) => x !== n) : [n, ...saved];
  persist("saved", saved);
  nav();
  if (dlg.open) {
    dlg.querySelector(".mark").outerHTML = mark(i);
    dlg.querySelector(".mark").focus({ preventScroll: true });
  } else {
    render(false);
    const button = cards.children[Math.min(old, visible.length - 1)]?.querySelector(".mark");
    (button || cards.querySelector("button"))?.focus({ preventScroll: true });
  }
}
function sampleLine(line, kind) {
  if (!kind.template) return esc(line);
  return line
    .split(new RegExp("(" + sample.source + ")", "g"))
    .map((p, i) => (i % 2 ? "<mark>" + esc(p) + "</mark>" : esc(p)))
    .join("");
}
function lineView(i, j, inDialog = false) {
  const [label, line] = db[i][5][j],
    kind = inspect(label, line);
  if (kind.type === "guide") {
    const dest = byName.get(kind.target);
    if (dest != null && dest !== i)
      return (
        '<button class="related" onclick="detail(' +
        dest +
        ",0," +
        inDialog +
        ')">' +
        ic("book-open") +
        "<span>See " +
        esc(kind.target) +
        "</span>" +
        ic("move-right") +
        "</button>"
      );
    return (
      '<div class="guideRef">Reference only · ' +
      esc(kind.target) +
      " is outside this catalog.</div>"
    );
  }
  const review = !inDialog && !kind.direct;
  const action = review ? "detail(" + i + "," + j + ")" : "copyExample(this)";
  const text = review
    ? kind.risk
      ? "Review changes"
      : "View example"
    : kind.template
      ? "Copy template"
      : "Copy example";
  const button =
    kind.noCopy && inDialog
      ? ""
      : '<button class="copy end ' +
        (review ? "review" : "") +
        (review && kind.risk ? " caution" : "") +
        '" title="' +
        text +
        '" aria-label="' +
        text +
        " for " +
        esc(db[i][0]) +
        '" onclick="' +
        action +
        '">' +
        (review
          ? (kind.risk ? "Review" : kind.noCopy ? kind.type : "View") + ic("chevron-right")
          : ic("copy")) +
        "</button>";
  const pre = kind.noCopy
    ? ""
    : inDialog && kind.template
      ? "<span class=tag>Template</span>"
      : "<b aria-hidden=true>$</b>";
  return (
    (inDialog && kind.info ? "<p class=hint>" + esc(kind.info) + "</p>" : "") +
    (inDialog && kind.risk ? '<p class="note warn">' + esc(kind.risk) + "</p>" : "") +
    '<div class="snippet">' +
    pre +
    "<code>" +
    sampleLine(line, kind) +
    "</code>" +
    button +
    "</div>"
  );
}
function render(reset = true) {
  if (reset) limit = 36;
  const term = q.value.trim(),
    searching = !!term;
  const result = search(term, { cat, sub, saved, recent, sort: sorter.selectedIndex });
  visible = result.res.slice(0, limit);
  suggest = result.suggestion;
  $("#clearQ").hidden = !searching;
  $("kbd").hidden = searching;
  const section =
    cat < 0
      ? ["All commands", "Saved", "Recent"][-cat - 1]
      : sub < 0
        ? categories[cat][0]
        : categories[cat][2][sub];
  const scope = $("#scope");
  scope.hidden = !searching || cat === -1;
  if (!scope.hidden)
    scope.innerHTML =
      "<span>Searching in <strong>" +
      esc(section) +
      '</strong></span><button onclick="broaden()">Search all ' +
      ic("move-right") +
      "</button>";
  $("#title").textContent = searching ? "Search results" : section;
  $("#count").textContent = result.res.length.toLocaleString();
  sorter.options[0].text = searching
    ? "Best match"
    : cat === -3
      ? "Newest first"
      : "Essentials first";
  $("#feedback").hidden = !suggest;
  $("#feedback").innerHTML = suggest
    ? 'Did you mean <button onclick="field(suggest)">' + esc(suggest) + "</button>?"
    : "";
  cards.innerHTML =
    visible
      .map(([i, , j]) => {
        const [n, d, , , , ex] = db[i];
        const label = j > 0 && searching ? ex[j][0].replace(/\[([a-z])\]/gi, "$1") : d;
        return (
          "<article><div class=row>" +
          tile(i) +
          '<button class=name onclick="detail(' +
          i +
          "," +
          j +
          ')">' +
          esc(n) +
          "</button>" +
          mark(i) +
          "</div><p>" +
          esc(label) +
          "</p>" +
          lineView(i, j) +
          "</article>"
        );
      })
      .join("") ||
    "<div class=empty><h2>" +
      (searching
        ? "No matches here"
        : cat === -2
          ? "No saved commands yet"
          : "No recent commands") +
      "</h2><p>" +
      (searching
        ? "Try fewer words, like “disk space” or “hidden files”."
        : cat === -2
          ? "Use the bookmark on any command to save it."
          : "Open a command to see it here.") +
      '</p><button onclick="' +
      (searching && cat !== -1 ? "broaden()" : "go(-1)") +
      '">' +
      (searching && cat !== -1 ? "Search all commands" : "Browse all commands") +
      "</button></div>";
  $(".more").hidden = result.res.length <= limit;
}
function openDialog(title, body, i) {
  dlg.innerHTML =
    "<div class=row>" +
    (detailStack.length > 1
      ? '<button aria-label="Previous command" onclick="backDetail()">' +
        ic("arrow-left") +
        "</button>"
      : "") +
    (i != null ? tile(i) : "") +
    "<h2 id=detailsTitle>" +
    esc(title) +
    "</h2>" +
    (i != null ? mark(i) : "<span class=end></span>") +
    '<button autofocus aria-label="Close" onclick="dlg.close()">' +
    ic("x") +
    "</button></div>" +
    body +
    '<div class="announce" role=status></div>';
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  dlg.querySelector("[autofocus]").focus({ preventScroll: true });
}
function backDetail() {
  detailStack.pop();
  const [i, j] = detailStack.pop();
  detail(i, j, true);
}
function detail(i, first = 0, nested = false) {
  if (!nested) detailStack = [];
  detailStack.push([i, first]);
  const [n, d, c, j, k, ex] = db[i];
  recent = [n, ...recent.filter((v) => v !== n)].slice(0, 60);
  persist("recent", recent);
  const ordered = [first, ...ex.map((_, t) => t).filter((t) => t !== first)];
  const hasTemplate = ex.some(([label, line]) => inspect(label, line).template);
  const guide = hasTemplate
    ? "Replace highlighted values and any other sample names before running a command."
    : "Check sample names and options before running a command.";
  openDialog(
    n,
    "<div class=muted>" +
      esc(categories[c][0]) +
      " › " +
      esc(categories[c][2][j]) +
      "</div><p>" +
      esc(d) +
      "</p><p class=note>" +
      guide +
      " Shellguide only copies text.</p>" +
      ordered
        .map(
          (t) =>
            "<section class=example><h3>" +
            esc(ex[t][0].replace(/\[([a-z])\]/gi, "$1")) +
            "</h3>" +
            lineView(i, t, true) +
            "</section>",
        )
        .join("") +
      "<p class=muted>Availability and options depend on your shell, distribution and installed packages.</p>",
    i,
  );
}
async function copyExample(btn) {
  const code = btn.parentElement.querySelector("code");
  if (!code) return;
  let ok = false;
  try {
    await navigator.clipboard.writeText(code.textContent);
    ok = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    try {
      ok = document.execCommand("copy");
    } catch {}
  }
  const msg = ok ? "Copied to clipboard" : "Text selected. Use your browser’s Copy command.";
  if (dlg.open) dlg.querySelector(".announce").textContent = msg;
  else notify(msg);
  if (!ok) return;
  btn.innerHTML = ic("check");
  setTimeout(() => {
    btn.innerHTML = ic("copy");
    if (dlg.open) dlg.querySelector(".announce").textContent = "";
  }, 1800);
}
function about() {
  const guide = [
    "<p>Press <kbd>/</kbd> to search. Type a task like “find large files” or a command like <code>df -h</code>. Press Enter to open the first result.</p>",
    "<p>Choose a category to narrow results. Use <strong>Search all</strong> to keep your words and search the whole catalog.</p>",
    "<p>Shellguide copies text and never runs commands. The dollar sign is the terminal prompt and stays out of the copy. Read each example and replace sample names and paths before pasting. Warnings cover common cases and can miss side effects.</p>",
    "<p>Saved commands, recent history and your preferred layout stay in this browser when storage is available. Downloading an offline copy leaves that personal data behind.</p>",
    "<p>Some tools need additional software. Commands and options vary across distributions and shells. Category assignments are approximate.</p>",
    '<h3 class="licenseIntro">Shellguide ' + esc(version) + " · Licenses and credits</h3>",
    "<p>The original app is free and open source under the MIT License.</p>",
    "<details><summary>Application · MIT</summary><pre>" + esc(licenses.app) + "</pre></details>",
    '<p>The catalog adapts the English common and Linux pages of <a href="https://github.com/tldr-pages/tldr" target="_blank" rel="noopener noreferrer">tldr-pages</a>, © 2014–present the tldr-pages team and contributors. Shellguide filters and reformats entries, rewrites descriptions and adds examples, categories and search terms. The catalog is available under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</p>',
    "<details><summary>Command catalog · CC BY 4.0</summary><pre>" +
      esc(licenses.catalog) +
      "</pre></details>",
    "<details><summary>Lucide and Feather icons · ISC and MIT</summary><pre>" +
      esc(licenses.icons) +
      "</pre></details>",
  ];
  openDialog("Using Shellguide", guide.join(""));
}

function downloadApp() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([renderPage(exportHeader, appScript)], { type: "text/html" }),
  );
  a.download = "Shellguide.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function switchView(i) {
  view = i;
  cards.classList.toggle("list", !!i);
  all(".switch button").forEach((b, j) => {
    b.classList.toggle("on", j === i);
    b.setAttribute("aria-pressed", String(j === i));
  });
  try {
    localStorage.setItem("sg-display", i ? "list" : "grid");
  } catch {}
}
$("#shade").onclick = () => {
  menu(false);
  $(".mobile button").focus();
};
$(".more").onclick = () => {
  const start = visible.length;
  limit += 36;
  render(false);
  cards.children[start]?.querySelector(".name")?.focus({ preventScroll: true });
  cards.children[start]?.scrollIntoView({ block: "nearest" });
};
q.oninput = () => {
  sorter.selectedIndex = 0;
  render();
};
sorter.onchange = () => render();
$("#clearQ").onclick = () => field("");
all(".tries button").forEach(
  (b) =>
    (b.onclick = () => {
      go(-1);
      field(b.textContent);
    }),
);
all(".switch button").forEach((b, i) => (b.onclick = () => switchView(i)));
document.onkeydown = (e) => {
  if (dlg.open || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
  if (e.key === "/" && document.activeElement !== q) {
    e.preventDefault();
    menu(false);
    q.focus();
    q.select();
  }
  if (e.key === "Escape") {
    if (!$("main").inert && q.value) field("");
    else if ($("main").inert) {
      menu(false);
      $(".mobile button").focus();
    }
  }
  if (e.key === "Enter" && document.activeElement === q) {
    e.preventDefault();
    if (!visible.length && suggest) field(suggest);
    else cards.querySelector(".name")?.click();
  }
};
dlg.onclick = (e) => {
  if (e.target !== dlg) return;
  let b = dlg.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
    dlg.close();
};
dlg.onclose = () => {
  const last = detailStack[0]?.[0];
  detailStack = [];
  if (last == null) return;
  const removed = cat === -2 && !saved.includes(db[last][0]);
  if (cat === -3 || removed) {
    render(false);
    const k = visible.findIndex((r) => r[0] === last);
    (
      cards.children[Math.max(0, k)]?.querySelector(".name") || cards.querySelector("button")
    )?.focus({ preventScroll: true });
  } else
    visible.forEach(([i], idx) => {
      const button = cards.children[idx]?.querySelector(".mark");
      if (button && button.getAttribute("aria-pressed") !== String(saved.includes(db[i][0])))
        button.outerHTML = mark(i);
    });
};
matchMedia("(max-width:930px)").addEventListener("change", () => menu(false));
let previousView = 0;
try {
  previousView = localStorage.getItem("sg-display") === "list" ? 1 : 0;
} catch {}
switchView(previousView);
nav();
render();
