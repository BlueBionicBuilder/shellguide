![Shellguide — Find Linux commands by task](docs/banner.svg)

# Shellguide

**Type what you want to do, even if you don't know the command.** Shellguide searches 6,431 Linux command entries, including shell built-ins, subcommands and cross-platform tools. Search and browsing work offline.

## Open the app

Download [index.html](index.html) and open the saved file in a modern browser with JavaScript enabled. If your repository viewer shows code, use its **Download raw file** button. If you downloaded the whole project, extract it first and open the top-level `index.html`.

That's the entire app. You don't need an account, a terminal, a server or a package manager to use it.

## Try a search

| Type this | First result | What you'll see |
| --- | --- | --- |
| where am I | `pwd` | The path of your current folder |
| show hidden files | `ls` | What the flags in `ls -la` do |
| how much space do I have left | `df` | Which column shows available space |
| how big is this folder | `du` | A total for the current folder and its contents |
| connect to Wi-Fi | `nmcli` | Where to put the network name and when to enter the password |

Press **/** to search, **Enter** to open the first result and **Esc** to close it. Paste a familiar example like `df -h` to find its explanation. You can also browse **Files & folders → Search & locate** or explore the other categories. If your results seem too narrow, choose **Search all**.

Open a card to read its examples, or bookmark it for later. **Review** flags examples that may change files or settings. Highlighted text marks common values to replace. The dollar sign represents the shell prompt and stays out of copied text.

## Before using an example

Shellguide never runs commands. Review each line and substitute your own paths and values before using a terminal. Some examples assume specific tools, shells or distributions. Automatic warnings can miss side effects. Check the local manual when unsure.

The catalog is a curated snapshot. It includes optional software and related guides. It doesn't inspect the programs installed on your machine. Some guides reference tools outside the catalog.

## Offline use and privacy

Search runs in your browser. The app doesn't send queries or command history to a server. Bookmarks, recently viewed entries and display preferences use local browser storage when available. They can differ between browsers, hosted versions and local files. **Download offline app** exports a clean copy without your saved data.

## Build and test

The release includes a ready-to-open [index.html](index.html). To change it, use Node.js 20 or newer. The build and tests use only Node's built-in modules. No dependency installation is needed.

```sh
node scripts/build.mjs
npm test
```

The tests check query rankings, category filters, examples, copy controls, license notices and offline export. They never run the example commands. For a first change, see [CONTRIBUTING.md](CONTRIBUTING.md).

For static hosting, serve the top-level `index.html`. All browser assets are embedded. The host must allow the page's inline JavaScript and CSS.

## Credits and licenses

The original application, documentation and artwork are under the [MIT License](LICENSE). The command catalog adapts [tldr-pages](https://github.com/tldr-pages/tldr) under [CC BY 4.0](licenses/CC-BY-4.0.txt). The Lucide icons include [ISC and MIT notices](licenses/Lucide.txt).

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the sources, changes and license boundaries. The HTML file also includes the licenses under **How to use**.
