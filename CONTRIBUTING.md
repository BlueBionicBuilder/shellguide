# Contributing to Shellguide

A useful issue can start with a search that surprised you. Include the words you typed, the result you got and what you expected. For a command correction, add your distribution, shell and a link to the relevant manual. Remove private paths, credentials and hostnames before posting.

## Make a change

1. Use Node.js 20 or later. Run `npm test` to check your starting copy.
2. Edit the source or catalog. The build overwrites `index.html`.
3. Add a regression case in [tests/search.mjs](tests/search.mjs) for a search fix. For behavior in the exported app, use [tests/release.mjs](tests/release.mjs).
4. Run `node scripts/build.mjs` and then `npm test`.
5. Open the rebuilt HTML, try your change and include the regenerated `index.html` in the same commit.

## Find the right file

| File | Purpose |
| --- | --- |
| [data/commands.json](data/commands.json) | Command names, descriptions, categories, keywords and example pairs |
| [data/categories.json](data/categories.json) | Category tree and icon names |
| [data/icons.json](data/icons.json) | Lucide SVG geometry |
| [src/engine.mjs](src/engine.mjs) | Search rules, ranking, typo suggestions and review labels |
| [src/app.js](src/app.js) | Cards, navigation, dialogs, clipboard and local storage |
| [src/shell.html](src/shell.html) and [src/styles.css](src/styles.css) | Layout and appearance |
| [src/illustration.js](src/illustration.js) | The pixel-art penguin and landscape |
| [src/offline.mjs](src/offline.mjs) | Offline export shared by the build and browser |
| [scripts/catalog.mjs](scripts/catalog.mjs) and [scripts/build.mjs](scripts/build.mjs) | Validate the source data and build the standalone file |

## Add a command

Give each entry a unique name. Use an existing category and topic exactly as written in the category tree. Keep the first example simple. Explain the effect of options, identify sample values and mention required software. Use a safe preview when a task could overwrite data. Keep provenance and license details for new material.

The following example is already represented in the catalog.

```json
{
  "name": "pwd",
  "description": "Show the full path of your current folder.",
  "category": "Files & folders",
  "topic": "Navigation",
  "keywords": "where am i current location path",
  "examples": [
    {
      "label": "Print the full path of your current folder.",
      "command": "pwd"
    }
  ]
}
```

## Review before sharing

Try searching by task and by command. Open the result with the keyboard. Confirm the examples, copied text and warnings. For interface changes, check a narrow screen and a wide one. Keep the app usable when disconnected.

Contribute under the existing license for the files you change. Application code uses MIT and the adapted catalog uses CC BY 4.0. See [third-party notices](THIRD_PARTY_NOTICES.md).
