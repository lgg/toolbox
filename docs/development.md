# Development and deployment

[Back to Toolbox](../README.md)

## Publish without a build

The `master` branch is the actual deployable static website, not a source tree that needs bundling. All five tool pages, local QR and incremental SHA/MD5 libraries, manifest, and versioned service worker are checked in. No npm installation, Node.js, CDN, backend, or project CI is required to publish or use it.

1. Open [Settings → Pages](https://github.com/lgg/toolbox/settings/pages).
2. Set **Source** to **Deploy from a branch**.
3. Select **master** and **/ (root)**, then **Save**.
4. After GitHub's built-in Pages deployment, open <https://lgg.github.io/toolbox/>.

GitHub itself may run a managed Pages deployment; the repository's manual validation workflow is separate. Do not select GitHub Actions as the Pages source, and do not publish `dist/` or create a separate deployment branch.

For any other static host, serve the repository's root site files over HTTPS, keeping the relative directory structure. Only `index.html`, the five utility directories, `assets/`, `src/`, `manifest.webmanifest`, and `sw.js` are needed at runtime.

## Run locally (no build)

Use any static HTTP server. For example, from the repository root:

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/>. Alternatively, with Node.js 22+ installed, run `npm run dev` and open <http://127.0.0.1:4173/toolbox/>. No package installation is required. Do not open the HTML via `file://`; modules and service workers need HTTP(S). Localhost is a secure context; physical Web NFC still requires supported hardware and browser.

## Maintenance and validation (optional)

Node.js 22+ is only needed for development commands; the package and lockfile have no external npm dependencies.

```sh
npm run check:static  # verify committed pages and cache version, without rewriting
npm test              # unit and actual vendored-library integration tests
npm run check:links   # optional network check of fixed public URLs
npm run sync:static   # only after modifying runtime files or the HTML template
```

Commit regenerated pages and `sw.js` together with runtime edits. The legacy `npm run build` alias merely refreshes these checked-in files; it is not a deployment step. Vendor source versions and MIT license notices are recorded in [src/vendor/README.md](../src/vendor/README.md).

The **Manual validation** workflow is triggered only by explicit dispatch, never by push or PR. It checks the static files, tests, and optionally links and real Chromium. It does not publish or build the site.

For optional local Chromium smoke tests, install Python Playwright and its Chromium (`python -m pip install playwright`, `python -m playwright install chromium`), then run `python scripts/browser-smoke.py`. It serves the checked-in site and exercises mobile viewport, local QR and hash, and offline reload without contacting map providers or physical NFC tags.


## Contributing

Keep business logic in testable ES modules in `src/`, UI labels bilingual, data local by default, dependencies pinned and no CI trigger added without agreement. Add regression tests for new formats. See [verification matrix](verification.md) for the acceptance sequence and known gaps. Optional extensions are tracked separately in [#8](https://github.com/lgg/toolbox/issues/8) and [#9](https://github.com/lgg/toolbox/issues/9). Third-party dependencies retain their original licenses.
