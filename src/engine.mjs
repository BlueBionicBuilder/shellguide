// SPDX-License-Identifier: MIT
// Keep this factory self-contained. The build embeds it in a classic script
// so that opening index.html from a local folder works without a web server.
export function createEngine(categories, db) {
  const priority =
    "ls cd pwd mkdir cp mv find grep cat df du ip free top ps rm touch nano less tail ping nmcli apt uname lsblk systemctl journalctl chmod whoami history clear man help exit tar unzip kill sudo ssh curl git echo tree lsusb lsb_release uptime acpi ss hostnamectl".split(
      " ",
    );
  // Search starts with exact examples and command names. Task terms use whole words.
  // Keep option case intact, e.g. ls -s and ls -S have different meanings.
  const canonical = (s) =>
    s
      .trim()
      .replace(/^\$\s+/, "")
      .replace(/\s+/g, " ");
  const normalize = (s) =>
    s
      .toLowerCase()
      .replace(/wi[\s‑–-]?fi/g, "wifi")
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const singular = (s) =>
    ({
      __proto__: null,
      directories: "directory",
      files: "file",
      folders: "folder",
      apps: "app",
      commands: "command",
      packages: "package",
      devices: "device",
      drives: "drive",
      programs: "program",
      processes: "process",
      users: "user",
      logs: "log",
      disks: "disk",
      pictures: "picture",
      ports: "port",
      services: "service",
      networks: "network",
    })[s] || s;
  const stop = new Set(
    "i do how can to the a an my on in is of me please want for you what whats with and your all using show would like am it this which there m could have get see where much are does from that im".split(
      " ",
    ),
  );
  const tokens = (s) =>
    normalize(s)
      .split(" ")
      .filter((w) => w && !stop.has(w))
      .map(singular);
  const byName = new Map(db.map(([n], i) => [n, i]));
  const examples = new Map(),
    names = new Map(),
    vocab = new Set();
  function record(map, key, item) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  const index = db.map(([n, d, c, j, k, e], i) => {
    const p = priority.indexOf(n),
      name = n.toLowerCase();
    record(names, name, i);
    e.forEach(([, line], j) => record(examples, canonical(line), [i, j]));
    const parts = [
      n,
      k,
      d,
      e.map((a) => a[0].replace(/\[([A-Za-z])\]/g, "$1")).join(" "),
      categories[c][0] + " " + categories[c][2][j],
    ];
    const words = new Map();
    parts.forEach((s, a) =>
      tokens(s).forEach((w) => {
        if (!words.has(w)) words.set(w, [100, 85, 65, 32, 18][a]);
        if (a < 3 && w.length >= 4 && w.length < 18 && /^[a-z]+$/.test(w)) vocab.add(w);
      }),
    );
    return { name, words, p: p < 0 ? 0 : 65 - p };
  });
  // Prefer task-specific examples when the user's question points to a particular action.
  const tasks = [
    [/^(what is |whats |how (?:to|do i) )?(reboot|restart my computer)$/, "reboot"],
    [/(?:start|launch) (?:the |a |my )?(?:systemd )?service/, "systemctl start"],
    [/stop (?:the |a |my )?(?:systemd )?service/, "systemctl stop"],
    [/restart (?:the |a |my )?(?:systemd )?service/, "systemctl restart"],
    [/running jobs|background jobs/, "jobs", "jobs -r"],
    [/run as (?:an )?(?:admin|administrator|root)|administrator (?:access|privileges)/, "sudo"],
    [/change (?:file |folder )?permissions?|make .*executable|permission denied/, "chmod"],
    [/change (?:the )?(?:owner|ownership)/, "chown"],
    [
      /^(?:where|what|print|show).*home (?:folder|directory)|^home directory$/,
      "echo",
      'echo "$HOME"',
    ],
    [/(?:go|navigate|return|back|change|take).*home\b/, "cd", "cd"],
    [/^(?:cd|go to|change to|navigate to) (?:my )?downloads\b/, "cd", "cd ~/Downloads"],
    [/rename.*(?:folder|directory)/, "mv", "mv -i old-folder new-folder"],
    [/find .*log files?|find log files?/, "find", 'find . -type f -iname "*.log"'],
    [
      /(?:find|locate|search for) (?:a |my |the )?(?:folder|directory)/,
      "find",
      'find . -type d -iname "projects"',
    ],
    [/\b(?:biggest|largest) (?:folders?|directories)\b/, "du"],
    [/\b(?:public|external) ip\b/, "ip", "ip -br addr"],
    [/\bcurrent ip\b/, "ip"],
    [
      /\b(?:remove|uninstall) (?:an? |the )?(?:software|package|application|app|program)\b/,
      "apt remove",
    ],
    [/install.*(?:fedora|rhel|red hat)/, "dnf", "sudo dnf install curl"],
    [/install.*(?:arch linux|manjaro)/, "pacman", "sudo pacman -S curl"],
    [/^how (?:do i|to) (?:restart|reboot)\b/, "reboot"],
    [/^echo /, "echo"],
    [/^ls (?:l|a|la)$/, "ls"],

    [/^disk$|^storage$/, "df"],
    [/^network speed$|^internet speed$|speed test/, "speedtest-rs"],
    [
      /^(where am i|where am i now|where i am|where im at)$|(?:current|working|what|which) (?:working )?(?:directory|folder|path|location)|(?:folder|directory) am i|full path of (?:my |this )?(?:folder|directory)/,
      "pwd",
    ],
    [/who am i|my user ?name|current user\b/, "whoami"],
    [
      /large(?:st)? files?|big(?:gest)? files?|files? (?:over|larger|bigger)/,
      "find",
      "find . -type f -size +100M",
    ],
    [
      /taking up|using up|uses? the most space|using (?:my )?(?:disk |storage )?space|biggest folders?|largest directories/,
      "du",
    ],
    [
      /how (?:big|large).*(?:folder|directory)|(?:folder|directory) size|size of .*(?:folder|directory)/,
      "du",
      "du -sh .",
    ],
    [
      /\b(?:disk space|storage space|space left|space remaining|free space|free storage|remaining storage|how much (?:disk |free )?(?:space|storage)|disk full|drive full)\b/,
      "df",
    ],
    [
      /check.*wifi.*(?:signal|strength|available)|(?:list|nearby|available|scan).*wifi|wifi.*(?:strength|networks|signal)/,
      "nmcli",
    ],
    [
      /\b(?:connect|join|reconnect|setup|configure|set up)\b.*\b(?:wifi|wireless|internet)\b|wifi connect/,
      "nmcli",
      'nmcli --ask device wifi connect "My WiFi"',
    ],
    [
      /\b(?:internet|network|wifi)\b.*(?:working|online|test|connected)|(?:test|check).*internet/,
      "ping",
    ],
    [/default (?:router|gateway)|router (?:ip|address)/, "ip", "ip route show default"],
    [/(?:my|local|find|show|check|computer) (?:local )?ip\b|ip address/, "ip"],
    [
      /(?:linux|os|system|distro|distribution) version|version of (?:my )?(?:linux|ubuntu|debian|mint)|(?:what|which) (?:linux|distro|distribution|os|operating system)/,
      "lsb_release",
    ],
    [/kernel.*(?:release|version)|version.*kernel/, "uname"],
    [/usb.*(?:device|connected|plugged|list)|(?:connected|attached|list).*usb$/, "lsusb"],
    [/\b(?:drives|disks|partitions|usb drive|storage devices|hard drive|flash drive)\b/, "lsblk"],
    [/battery|charge left/, "acpi"],
    [/open ports?|listening ports?|ports? (?:are )?open/, "ss"],
    [/up ?time|how long.*running/, "uptime"],
    [
      /(?:set|change|check|current|display|show) (?:the |my )?(?:time|time zone|timezone|date)/,
      "timedatectl",
    ],
    [/cpu (?:model|info|type|cores)|how many cores/, "lscpu"],
    [/(?:using|consuming|uses|taking).*(?:cpu|ram|memory)|slow|task manager|cpu usage/, "top"],
    [/\b(?:ram|memory)\b/, "free"],
    [/running (?:apps|programs|processes)|list processes/, "ps"],
    [
      /running services|list services|services.*running/,
      "systemctl",
      "systemctl list-units --type=service --state=running",
    ],
    [/(?:stop|close|terminate|quit).*?(?:app|program|process)|frozen program/, "kill"],
    [/system (?:log|error)|boot log/, "journalctl"],
    [/(?:shut down|turn off|power off|shutdown)/, "shutdown"],
    [/(?:restart|reboot) (?:the |my )?(?:computer|pc|system|linux|laptop)/, "reboot"],
    [/installed (?:packages|apps|applications|programs|software)/, "apt", "apt list --installed"],
    [/(?:install|download).*(?:on |for )?(?:fedora|rhel|red hat)/, "dnf"],
    [/(?:install|download).*(?:arch linux|manjaro)/, "pacman"],
    [
      /\binstall\b.*\b(?:app|apps|application|applications|software|program|package|packages|mint|ubuntu|debian)\b/,
      "apt install",
    ],
    [/(?:update|upgrade).*(?:mint|ubuntu|debian|packages|apps)/, "apt upgrade"],
    [/list (?:all )?(?:local )?users|user accounts/, "getent", "getent passwd"],
    [/sort.*size|size.*sort/, "ls", "ls -lhS"],
    [
      /(?:hidden|invisible) (?:files?|folders?)|(?:list|show|view|see) (?:me )?(?:all )?(?:my |the )?(?:files|folders)|what.*(?:here|inside.*folder)/,
      "ls",
    ],
    [
      /(?:search|find|look).*?(?:text|word|phrase|string|inside|contains?)|files? containing/,
      "grep",
    ],
    [
      /where.*file|(?:find|search|locate|lost|look for).*(?:file|folder|directory|document)/,
      "find",
      'find . -iname "notes.txt"',
    ],
    [/(?:make|create|add|new).*?(?:directory|folder)/, "mkdir"],
    [/(?:make|create|new).*?(?:empty |text )?file/, "touch"],
    [/(?:remove|delete|erase).*empty (?:folder|directory)/, "rmdir"],
    [/(?:remove|delete|erase).*?(?:folder|directory)|move.*(?:trash|recycle bin)/, "trash"],
    [/(?:remove|delete|erase).*?file/, "rm"],
    [/(?:copy|duplicate).*?(?:folder|directory)/, "cp", "cp -ri projects projects-backup"],
    [/^(?:how .* )?(?:move|rename) (?:a |my |the )?(?:file|folder|directory)/, "mv"],
    [/read.*file|(?:open|view|show).*?(?:text file|file contents)/, "cat"],
    [/edit .*file/, "nano"],
    [/open (?:a |my |the )?file/, "xdg-open"],
    [/(?:zip|compress).*?(?:directory|folder)/, "zip"],
    [/unzip|extract.*zip/, "unzip"],
    [/back.*(?:directory|folder)|go up|parent (?:folder|directory)|go back/, "cd"],
    [/history|previous.*command/, "history"],
    [/clear.*(?:screen|terminal)/, "clear"],
  ];
  function oneEdit(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    if (a.length > b.length) return oneEdit(b, a);
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
    return (
      a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
    );
  }
  const familiar = new Set(
    "delete remove rename folder search directory linux process install screen terminal file hidden disk space check create permission memory network battery command copy move update display list".split(
      " ",
    ),
  );
  function correction(words) {
    const corrected = words.map((w) => {
      if (w.length < 4 || vocab.has(w)) return w;
      for (const a of familiar) if (oneEdit(a, w)) return a;
      for (const n of priority) if (n.length >= 4 && oneEdit(n, w)) return n;
      return w;
    });
    return corrected.join(" ") === words.join(" ") ? "" : corrected.join(" ");
  }
  function search(text, { cat = -1, sub = -1, saved = [], recent = [], sort = 0 } = {}) {
    const raw = canonical(text),
      key = raw.toLowerCase(),
      phrase = normalize(raw),
      words = [...new Set(tokens(raw))];
    const res = [],
      promote = new Map(),
      allTerms = raw.split(" ");
    const allowed = (i) => {
      let [n, , c, j] = db[i];
      return cat === -2
        ? saved.includes(n)
        : cat === -3
          ? recent.includes(n)
          : cat < 0 || (c === cat && (sub < 0 || sub === j));
    };
    function boost(i, score, j = 0) {
      if (i != null && allowed(i) && score > (promote.get(i)?.score || 0))
        promote.set(i, { score, j: Math.max(0, j) });
    }
    for (const i of names.get(key) || []) boost(i, db[i][0] === raw ? 30000 : 29000);
    if (!names.has(key))
      for (const [i, j] of examples.get(raw) || [])
        boost(i, 24000 + (raw.startsWith(db[i][0] + " ") ? 200 : 0), j);
    if (raw && !names.has(key)) {
      for (const [pattern, n, code] of tasks) {
        const i = byName.get(n);
        if (i == null || !allowed(i) || !pattern.test(phrase)) continue;
        boost(
          i,
          phrase === "who am i" ? 27000 : 10000,
          code ? db[i][5].findIndex((e) => e[1] === code) : 0,
        );
        break;
      }
    }
    if (/^[-+][a-z0-9-]+$/i.test(raw)) {
      db.forEach((r, i) => {
        const j = r[5].findIndex(([, line]) => line.split(" ").includes(raw));
        if (j >= 0) boost(i, 7000, j);
      });
    }
    if (allTerms.length > 1) {
      const first = allTerms[0],
        shellLine = /\s[-+./~]|\s\S+\.\w+$/.test(raw);
      if (
        shellLine ||
        (!stop.has(first) &&
          ![
            "find",
            "install",
            "clear",
            "open",
            "sort",
            "touch",
            "zip",
            "free",
            "list",
            "time",
            "who",
            "echo",
            "last",
            "file",
            "test",
            "kill",
            "which",
            "where",
            "make",
            "top",
            "help",
            "history",
            "date",
            "set",
            "show",
            "tree",
            "yes",
            "users",
            "cut",
            "locate",
            "connect",
            "edit",
            "copy",
            "read",
            "login",
            "view",
            "search",
            "run",
            "check",
            "man",
          ].includes(first))
      ) {
        for (let end = Math.min(allTerms.length - 1, 5); end >= 1; end--) {
          const parent = allTerms.slice(0, end).join(" ");
          if (byName.has(parent)) {
            boost(byName.get(parent), shellLine ? 14000 : 3500);
            break;
          }
        }
      }
    }
    index.forEach(({ name, words: dict, p }, i) => {
      if (!allowed(i)) return;
      let factor = cat === -3 ? 100 - recent.indexOf(db[i][0]) : p;
      if (!raw) {
        res.push([i, factor, 0]);
        return;
      }
      let pinned = promote.get(i);
      if (pinned) {
        res.push([i, pinned.score + factor, pinned.j]);
        return;
      }
      if (name.startsWith(key + " ")) {
        res.push([i, 1800 + factor, 0]);
        return;
      }
      if (
        name.startsWith(key) &&
        !key.includes(" ") &&
        ![
          "disk",
          "folder",
          "file",
          "copy",
          "wifi",
          "delete",
          "history",
          "network",
          "space",
          "app",
          "package",
          "move",
          "time",
          "text",
          "monitor",
          "memory",
          "cpu",
          "user",
          "list",
          "show",
          "ip",
          "rename",
          "directory",
          "find",
          "search",
          "linux",
          "ram",
          "install",
          "size",
          "process",
          "editor",
        ].includes(key)
      ) {
        res.push([i, 700 + factor - name.length / 100, 0]);
        return;
      }
      if (!words.length || /^[-+]/.test(raw)) return;
      let score = 0;
      for (let w of words) {
        let hit = dict.get(w) || (w.length >= 3 && name.includes(w) ? 20 : 0);
        if (!hit) return;
        score += hit;
      }
      res.push([i, Math.min(score, 1000) + factor, 0]);
    });
    res.sort(
      ([a, x], [b, y]) =>
        (sort ? 0 : y - x) || index[a].name.localeCompare(index[b].name) * (sort === 2 ? -1 : 1),
    );
    const suggestion =
      raw &&
      !names.has(key) &&
      !examples.has(raw) &&
      words.length &&
      (!res.length || res[0][1] < 700)
        ? correction(words)
        : "";
    return { res, suggestion };
  }

  // Only reviewed examples can be copied directly from a card.
  const quick = new Set([
    "ls",
    "ls -l",
    "ls -la",
    "ls -a",
    "ls -lh",
    "ls -lhS",
    "ls -1",
    "pwd",
    "pwd -P",
    "cd ..",
    "cd",
    'echo "$HOME"',
    "cd ~/Downloads",
    "df -h",
    "du -sh .",
    "du -h --max-depth=1 ~",
    "ip -br address",
    "ip a",
    "ip route show default",
    "free -h",
    "top",
    "ps aux",
    "whoami",
    "uname -r",
    "lsusb",
    "lsblk -f",
    "lsb_release -a",
    "cat /etc/os-release",
    "ss -lntu",
    "uptime",
    "acpi",
    "nmcli device wifi list",
    "nmcli device status",
    "systemctl --failed",
    "systemctl list-units --type=service --state=running",
    "apt list --installed",
    "find . -type f -size +100M",
    'find . -iname "*.pdf"',
    "man ls",
    "help cd",
    "git status",
    "tree -L 2",
    "date",
    "hostnamectl",
    "timedatectl",
  ]);
  const sample =
    /path\/to\/[\w./-]+|(?:^|\s)(?:username|remote_host|password|unit|package|interface_name|process_id|hostname|container_id|file_name|filename|num|search_pattern|notes\.txt|backup\.txt|new\.txt|old\.txt|script\.sh|app\.log|archive\.zip|archive\.tar\.gz|empty-folder|old-folder|new-folder|old-project|projects(?:-backup|\.zip)?\/?)(?=$|[\s@])|username@remote_host|My WiFi/;
  function inspect(label, line) {
    const clean = label.replace(/\[([a-z])\]/gi, "$1");
    if (/^tldr\s+[^-]/.test(line)) return { type: "guide", target: line.slice(5), noCopy: true };
    if (/^<[^>]+>/.test(line))
      return { type: "Keys", noCopy: true, info: "Use these keys inside the program." };
    if (/(^|\S)\|(?=\S)|\.\.\.|…/.test(line))
      return {
        type: "Syntax",
        noCopy: true,
        info: "This is shorthand. Choose one of the alternatives or supply the missing values. Do not paste the notation into a shell.",
      };
    const template = sample.test(line);
    const base = { type: template ? "Template" : "Example", template };
    if (quick.has(line)) return { type: "Example", direct: true };
    if (
      / --help$|^(?:kill -l|trash-list|apt(?:-get)? -s |apt [\w-]+ -s\b|apt update --print-uris|systemctl status|sudo -l$)/.test(
        line,
      )
    )
      return base;
    if (
      /^(?:(?:sudo )?(?:systemctl )?(?:poweroff|halt|shutdown|reboot)|systemctl (?:suspend|hibernate))\b/.test(
        line,
      )
    )
      return {
        ...base,
        risk: "May interrupt your session or turn off the computer. Save your work first.",
      };
    if (/^mkdir /.test(line))
      return { ...base, risk: "Creates a folder. Check that you are in the right location first." };
    if (/^touch /.test(line))
      return { ...base, risk: "Creates a file or changes the timestamps of an existing one." };
    if (/^rm /.test(line))
      return {
        ...base,
        risk: "Deletes files without sending them to the Trash. Double-check the filenames.",
      };
    if (
      /^(?:rm|rmdir|shred|unlink|trash-empty|trash-rm|truncate|dd|wipefs|git clean|git reset --hard)\b/.test(
        line,
      ) ||
      /(?:^|\s)-delete\b|(^|[^>])>(?!>)/.test(line) ||
      /\b(?:delet\w*|eras\w*|wip\w*|overwrit\w*|destroy\w*|discard\w*|purge\w*)\b/i.test(clean)
    )
      return {
        ...base,
        risk: "May delete or replace data. Check the target and make sure you can recover anything important.",
      };
    if (/^sudo\b|^(?:chmod|chown|chgrp|setfacl|usermod|passwd|useradd)\b/.test(line))
      return {
        ...base,
        risk: "Changes access or uses administrator privileges. Check the account, target and permissions.",
      };
    if (
      /^(?:cp|mv|touch|mkdir|trash-put|trash|zip|git restore|git checkout|unzip(?! -l)|tar -[xc])\b/.test(
        line,
      )
    )
      return {
        ...base,
        risk: "Can create, replace or move files. Check the source and destination.",
      };
    if (/^nmcli .*wifi connect\b/.test(line))
      return {
        ...base,
        risk: "Changes your network connection. Use a trusted network and type the password only at the terminal prompt.",
      };
    if (
      /^(?:kill|pkill|killall|systemctl (?:disable|enable|stop|start|restart)|history -[cdw])\b/.test(
        line,
      ) ||
      /\b(?:remove[sd]?|removing|uninstall\w*|restart\w*|install(?:s|ing)?|terminate[sd]?|disable[sd]?)\b/i.test(
        clean,
      )
    )
      return {
        ...base,
        risk: "This may change your system or interrupt running programs. Review the target first.",
      };
    return base;
  }
  return { search, byName, inspect, priority, tasks, sample };
}
