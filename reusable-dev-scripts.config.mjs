// Packaging, publishing and pinned downloads come from reusable-dev-scripts (rds).
// Compiling (vscode:prepublish) and the tests stay in this project's own scripts.
// Publishing reads VSCE_PAT (Visual Studio Marketplace) and OVSX_PAT (Open VSX) from the environment.
import { defineConfig } from "reusable-dev-scripts";

// The WaveDrom skins run inside the extension's webview, so they are pinned by SHA-256:
// `npm run vendor:update` is the only step that accepts new upstream content (review the diff),
// and `npm run vendor:check` fails when a file or the lock changed unnoticed.
//
// localScripts/wavedrom.min.js is pinned at the 3.7.0 that is committed (`rds vendor lock` recorded it without
// downloading). The site now serves 3.9.0: `npm run vendor:update` would move to it, so run the webview tests
// and review the diff before accepting that.
// localScripts/skins/width.html is not listed: it is maintained in this repository (the site no longer serves it).
const skins = ["dark", "default", "lowkey", "narrow", "narrower", "narrowerer"];

export default defineConfig({
  version: 1,
  vscode: { output: ".vsix/{name}-{version}.vsix" },
  // `production:extension:publish:bump`: bump the minor version, package one VSIX and send that file to both registries.
  // After a failure that reached no registry, run it again (same version). After a partial one, add `-- --resume`.
  release: { targets: { extension: { kind: "vscode", bump: "minor" } } },
  vendor: {
    lockFile: "localScripts/vendor.lock.json",
    files: [
      { path: "localScripts/wavedrom.min.js", url: "https://wavedrom.com/wavedrom.min.js" },
      ...skins.map((skin) => ({
        path: `localScripts/skins/${skin}.js`,
        url: `https://wavedrom.com/skins/${skin}.js`,
      })),
    ],
  },
});
