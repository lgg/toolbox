# Toolbox

> Local-first browser utilities · EN / RU · No accounts, uploads or analytics

**Status: checked-in static MVP ready for branch publication and acceptance testing; not yet published or fully browser/device verified.** Planned live URL: <https://lgg.github.io/toolbox/>. The project is source-available for non-commercial use; see [LICENSE](LICENSE).

| Tool | Purpose |
|---|---|
| Navigation links | Convert places and routes between Google Maps, Yandex Maps, Yandex Navigator, 2GIS, Apple Maps, Waze, OSM, OsmAnd, HERE WeGo and Android geo links, with manual confirmation and bookmarkable Toolbox route shortcuts. |
| VPN / Proxy inspector | Parse VLESS, VMess JSON, Shadowsocks, Trojan, Hysteria2 (single-port, multi-port and Realm), TUIC v5 and WireGuard / AmneziaWG configuration files; show redacted details and explicitly export credentials/QR. |
| NFC NDEF | Construct URI, text, Wi-Fi WSC, vCard and MIME records; import binary or hex and export binary; optional physical Web NFC. |
| Display PPI / DPI | Physical density and dimensions, aspect ratio, logical resolution, Android dp, platform and virtual-display DPI presets. |
| File checksums | SHA-256/SHA-512 in a dedicated worker with chunking, cancellation and comparison (plain hex, GNU checksum-file lines and BSD digest lines). |
| External tools | [Days of Your Life](https://lgg.github.io/days-of-your-life/) ([source](https://github.com/lgg/days-of-your-life)); [Plain Text to Bookmarks](https://lgg.github.io/plain-text-to-bookmarks/) ([source](https://github.com/lgg/plain-text-to-bookmarks)). |

## Publish without a build

The `master` branch is the actual deployable static website, not a source tree that needs bundling. All five tool pages, local QR and incremental SHA libraries, manifest, and versioned service worker are checked in. No npm installation, Node.js, CDN, backend, or project CI is required to publish or use it.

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

Commit regenerated pages and `sw.js` together with runtime edits. The legacy `npm run build` alias merely refreshes these checked-in files; it is not a deployment step. Vendor source versions and MIT license notices are recorded in [src/vendor/README.md](src/vendor/README.md).

The **Manual validation** workflow is triggered only by explicit dispatch, never by push or PR. It checks the static files, tests, and optionally links and real Chromium. It does not publish or build the site.

For optional local Chromium smoke tests, install Python Playwright and its Chromium (`python -m pip install playwright`, `python -m playwright install chromium`), then run `python scripts/browser-smoke.py`. It serves the checked-in site and exercises mobile viewport, local QR and hash, and offline reload without contacting map providers or physical NFC tags.

## Privacy and limitations

- Inputs remain in browser memory; clipboard, exports, QR and map navigation are explicit actions. Language/theme preferences alone are stored under `toolbox:`. Project paths on a shared origin are not security boundaries. VPN, NFC and hash inputs/results are cleared on page exit and BFCache restoration; this does not guarantee secure erasure from browser/OS memory or external clipboard/history. Do not treat the browser as a credential vault.
- Offline shell is cached using a scoped service worker with a content-derived version. Only allowlisted app files are cached. An initial successful network load is required. Language changes rebuild the active tool and may clear inputs.
- Maps: opaque short links and provider IDs are not resolved automatically; open the original and paste expanded coordinates/address. No geocoder, CORS proxy or hidden network request. Native navigation restrictions and provider behavior need device verification. Yandex route generation requires confirmed coordinates; modern Apple Maps URLs support repeated waypoints (iOS 18.4+, macOS 15.4+), with a separate legacy link for single-stop routes. Toolbox shortcut links contain the route and optional label in the URL fragment (not sent in HTTP requests); they may remain in browser history or clipboard, and never navigate automatically. QR/bookmark links disclose destination when opened. OsmAnd supports explicit pins and two-coordinate routes. Android geo: links open a compatible app where supported; HERE supports coordinate pins and driving routes with ordered stops; unsupported route options remain opaque. Route links preserve supported locations/stops but not arbitrary provider travel/avoidance options; the UI warns before opening. Package-specific intents, privacy-safe share target and external geocoding are post-MVP evaluations (#8).
- VPN: synthetic fixture coverage only; VMess JSON format, Shadowsocks SIP002/legacy variants, VLESS and Trojan. Hysteria2/hy2 supports ordinary and multi-port URIs; Realm URIs distinguish the rendezvous token, name and VPN authentication. No connections are made. WireGuard / AmneziaWG .conf inspection validates structure, keys, IP prefixes and endpoints; unknown fields are counted, hooks never execute, and common numeric AmneziaWG parameters and non-overlapping header ranges are validated; newer client-specific options still need compatibility fixtures. Raw QR/export contains the original configuration; client compatibility is not guaranteed. TUIC v5 `tuic://` / `tuic5://` UUID/password share links are inspected with validated common options; other client-specific variants are post-MVP (#9). This tool is not a VPN client or reachability checker.
- NFC: Web NFC requires supported Chrome Android, secure context, permission and compatible tags. NDEF records only, no access-control cloning, no read-only operations. Web NFC reads can be imported into the builder for supported URL, text, MIME and empty records; IDs are preserved when representable as UTF-8. Web NFC normalizes wire encoding, so this is not a byte-exact tag backup. NDEF input is limited to 1 MiB and 256 records; IDs are shown as hex, and WPA/WPA2 passphrases or hexadecimal PSKs are validated. Chunked NDEF records are rejected; Wi-Fi WSC compatibility varies by reader. WSC summaries show SSID, authentication and encryption without displaying the key; raw binary/hex/QR still contain the original network credentials. Binary/hex output is not a physical tag; QR encodes the hex text. APK signing is not part of this tool.
- Display calculations use square pixels and positive dimensions; scale and Android logical DPI are independent from physical PPI. Switching diagonal units preserves the physical size; inverse resolution has separate units. Calculated values are rounded for display.
- Hash: cryptographic digest comparison does not authenticate publisher identity. SHA-1/MD5 omitted deliberately. APK/APKS signing-certificate mode is not included.
- External tools retain independent repositories. Canonical external links follow the upstream READMEs; run `npm run check:links` to verify live endpoints before release.

## Contributing

Keep business logic in testable ES modules in `src/`, UI labels bilingual, data local by default, dependencies pinned and no CI trigger added without agreement. Add regression tests for new formats. See [verification matrix](docs/verification.md) for the acceptance sequence and known gaps. Optional extensions are tracked separately in [#8](https://github.com/lgg/toolbox/issues/8) and [#9](https://github.com/lgg/toolbox/issues/9). Third-party dependencies retain their original licenses.

## Additional local tool options

- File checksums: SHA-256, SHA-512 and legacy MD5, all incremental and offline. MD5 is for compatibility only, not collision-resistant security checks.
- Display: browser-reported current screen, CSS dimensions, DPR, estimated pixel resolution, available area and color depth. On supporting browsers, explicitly grant Window Management permission to choose connected displays. No physical diagonal, OS scaling, hardware PPI or Android logical DPI is inferred from DPR; enter them manually. Browser zoom and privacy settings can change reported values.
- VPN inspector: the tool page lists VLESS, VMess, Shadowsocks, Trojan, Hysteria2, TUIC v5, WireGuard and AmneziaWG. Single configuration, no subscription fetching.
- Navigation: the tool page lists supported providers and lets you select source (Auto/manual/provider) and target (all compatible apps/one app). Known URLs without a scheme can be normalized; opaque short links still need manual expansion or confirmed coordinates. No external API or redirect resolution.
