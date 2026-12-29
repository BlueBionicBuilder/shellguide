// SPDX-License-Identifier: MIT
// This function also runs in the browser. Preserve the original script verbatim.
// Never serialize the live page, which can contain a visitor's search and history.
export function renderPage(header, script) {
  return header + "\x3cscript>" + script + "<\/script>\n</body>\n</html>\n";
}
