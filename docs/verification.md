# Verification and remaining acceptance checks

## Local verification and build-free architecture

- The prior 257-test baseline was rerun successfully in Node.js before the static conversion.
- The replacement vendored MIT hash implementations were checked with 16 incremental test vectors against independently computed Node crypto results, including padding boundaries and a file larger than 4 MiB. A Unicode QR matrix was decoded by an independent QR decoder. The full new Node suite (including additional committed vendor integration cases) and actual browser PNG/worker behavior remain acceptance checks.
- All five root tool pages and the service worker cache version were independently reproduced using Node crypto and the verified Git blob inventory. They are checked in, along with `.nojekyll`, pinned local vendor code, notices and a dependency-free package lock. No build or registry access is needed for serving the site.
- `npm run check:static` is read-only; `npm run sync:static` refreshes generated pages and service worker only after code maintenance. The manual workflow tests the actual root site, not a dist artifact.
- Browser, actual offline service worker, accessibility, mobile and physical NFC tests remain pending. The managed Chromium environment previously blocked navigation. No GitHub Actions run or Pages deployment was requested for this conversion.

## Issue checklist

| Issue | Implemented in source | Pending before closure |
|---|---|---|
| #1 | Shell, metadata-driven bilingual category directory/search, keyboard skip link, localized document metadata, themes, EN/RU controls, checked-in static pages, PWA manifest/scoped cache, manual-only validation workflow, non-commercial license | Reference icon markup compared and matched; localized known errors/warnings and privacy lifecycle added. Pending full validation of the checked-in site, real browser/keyboard/mobile and translation checks, Pages publication. Optional share target: #8. |
| #2 | Local parser, provider link generation (including modern Apple waypoints and native Navigator round-trip), manual expansion and confirmation, QR/copy/share/export, fragment-based route shortcuts | Real device samples, redirect/provider HTTP checks and compatibility matrix. Ambiguous links rejected or kept opaque; route mode warning included. Optional package-specific intents, share target, geocoding and advanced route option mapping: #8. |
| #3 | Six URI families (including Hysteria2 multi-port/Realm and TUIC v5), WireGuard/AmneziaWG .conf inspection, redaction, QR, copy, export | Real browser QR test, real client interoperability checks. Source audit and common AmneziaWG numeric/range validation completed; additional variants: #9. |
| #4 | NDEF URI/text/WSC/vCard/MIME, binary/hex import/export, multiple records, Web NFC permission/confirmation/cancel, supported Web NFC record import | Mocked capacity/permission/cancellation and confirmation tests pass; 1 MiB/256-record bounds, record IDs and WPA key format checks pass; WSC field decoder implemented; physical reader interoperability, UI tests and tag compatibility pending |
| #5 | PPI, unit conversion preserving physical size, aspect, scale, dp, independent inverse resolution units, platform/virtual-display presets and browser screen inspection | Browser accessibility and live form behavior; extreme inputs covered locally. |
| #6 | Chunking and cancellation worker, SHA-256/512 and legacy MD5 integration, checksum-file-line validation/export | 64 MiB virtual-file test verifies bounded 1 MiB reads with a reference digest; full vendored hash integration suite and actual worker/browser large-file tests; optional SHA-1 and signing mode evaluation: #9. |
| #7 | External cards, source links, README | Canonical URL verified against upstream README and source redirect; manual link-check script added; actual HTTP reachability pending |

## Provider decisions

Google Maps URLs: https://developers.google.com/maps/documentation/urls/get-started (api=1, encoded parameters, maximum 2048 characters). Yandex Navigator: https://yandex.ru/dev/navigator/doc/ru/concepts/navigator-url-params (coordinate-only routing, native launch restrictions apply). See original issue #2 for provider licensing and CORS references. No bypass or signing credentials. No geocoding in this implementation. A viewport is not a confirmed pin. Apple unified URLs: https://developer.apple.com/documentation/mapkit/unified-map-urls (iOS 18.4+, macOS 15.4+; repeated `waypoint` parameters); single-stop legacy links remain available. Yandex Maps web route examples document coordinate pairs, not free-text addresses: https://yandex.ru/blog/mapsapi/kak-sformirovat-ssylku-na-yandeks-karty. Until device verification, no text-based Yandex route URL is emitted. Waze deep links: https://developers.google.com/waze/deeplinks.

## Privacy-first share-target decision

The optional PWA share target is tracked in #8 and deferred until a tested service-worker-only handoff is available. A GET-based share target may put a shared address or link in the hosting request and browser history, while a static host cannot process POST without a service worker. Do not silently relax the no-upload requirement. Manual paste remains supported.

## Browser/device matrix (not yet executed)

- Chromium desktop / Firefox / Safari: home, refresh on tool URL, theme/language, keyboard, clipboard failure, local QR and hash, offline reload, service worker scope.
- Chrome Android: native provider handoff with/without installed apps; Web NFC unsupported/denied/aborted/small tag/valid tag; confirm no writes occur without confirmation.
- Safari iOS: offline builder, external link handoff, clipboard/share permissions.
- GitHub Pages: `/toolbox/` path, external canonical links, direct page load, no requests to external hosts except deliberate navigation; ensure no other origin project's caches are deleted.

## Follow-up format decisions

- OsmAnd documented `pin`, `start` and `finish` links and Android `geo:` links are supported: https://osmand.net/docs/technical/algorithms/osmand-intents/. Ambiguous `geo:` searches with nonzero map center are not interpreted as pins. HERE coordinate pins and coordinate driving routes follow https://docs.here.com/wego-pro/docs/share-location-dl and https://docs.here.com/wego-pro/docs/share-route-dl. Routes with place IDs, pass-through stops or non-driving options remain opaque; current origin may use `mylocation`. Device behavior remains unverified.
- Hysteria2 official URI documentation: https://hysteria.network/docs/developers/URI-Scheme/. Single-port and multi-port `hy2`/`hysteria2` links and `hysteria2+realm`/`hysteria2+realm+http` variants are inspected locally; token, realm name, STUN addresses and credentials are masked by default. Port ranges are stored as ranges, not expanded. WireGuard section-based .conf inspection is implemented (https://www.man7.org/linux/man-pages/man8/wg-quick.8.html); AmneziaWG extensions are recognized structurally (https://docs.amnezia.org/documentation/amnezia-wg/) without version-specific compatibility validation. Hooks are counted, not executed or displayed in the summary. TUIC protocol specification does not establish one universal share URI (https://github.com/tuic-protocol/tuic); common UUID/password TUIC v5 `tuic://` and `tuic5://` variants now follow the client format documented at https://docs.sanaei.dev/docs/config/tuic/. Other variants and version-specific AmneziaWG compatibility are tracked in #9.
- Web NFC converts supported browser records to NDEF with explicit errors for unknown record types and invalid binary IDs. Text encoding can be normalized; it is not raw tag backup. Reference: https://developer.mozilla.org/en-US/docs/Web/API/NDEFRecord.
- SHA-1 and APK/APKS signing-certificate parsing remain out of scope. MD5 is available for legacy checksum compatibility, not security-sensitive verification. The latter requires ZIP/signature verification and a trust model distinct from a checksum.

## Geocoding evaluation (2026-12-02)

- Public OSMF Nominatim is not suitable for this generic toolbox under its [usage policy](https://operations.osmfoundation.org/policies/nominatim/); do not integrate it.
- Geoapify offers a browser-capable REST service with configurable CORS, an API key, quotas and attribution requirements. See [API documentation](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/), [key restrictions](https://myprojects.geoapify.com/help/api-keys/) and [pricing](https://www.geoapify.com/pricing/). An optional future integration would require the user's own restricted key, explicit one-query consent, provider attribution and a candidate confirmation screen. Do not bundle a key or send a complete share link to the geocoder. Actual CORS and privacy terms must be verified before enabling it.
- Self-hosted [Pelias](https://pelias.github.io/pelias/) requires a separate indexed geocoder service and operator-managed data, outside the static Pages architecture. A separately approved deployment may be considered later. A geocoder cannot resolve arbitrary opaque provider share IDs.
- Decision: keep the current local manual coordinate/address workflow and strict `connect-src 'self'`. No external geocoding or redirect resolution enabled without an explicit design decision and verified provider policy.

## MVP static source and acceptance sequence

The original seven issues remain open for acceptance; the source implementation is now a ready-to-serve static website in `master`. No dependency installation, generated deployment artifact, separate deployment branch or project CI is required for publication. Optional next-version integrations remain tracked in #8 and #9.

1. When the repository owner wants publication, use **Settings → Pages → Deploy from a branch → master → / (root) → Save**. GitHub's own Pages deployment is separate from the manual validation workflow.
2. When explicitly authorized, dispatch **Manual validation** (browser smoke and links enabled by default) or run the documented checks locally. Confirm static consistency, unit and vendored-library integration tests, actual Chromium, local PNG/worker functionality and public directory links; fix any failures.
3. Run the remaining device/browser matrix (actual Android NFC, navigation handoff, Safari/iOS, keyboard and translation checks). Record results and resolve defects.
4. Verify the live Pages URL before closing the original acceptance issues.

The repository workflow still has only `workflow_dispatch` and has no publishing job, dependency installation or build step. The dependency-free lockfile is checked in; npm is not required by the website.

## Catalog design refresh

Card layout follows the Android Power User Toolkit reference: local distinct SVG icons, primary open and secondary GitHub link buttons, fixed two-column tracks above 540px, and a single capped 380px track on narrower screens. Singleton/filtered entries retain the same width as siblings. All five checked-in tool pages include a direct, localized catalog return link in the header; the homepage hides it. The new catalog module is included in the offline shell. Six new local design tests passed (263 checks with the previous local core suite); the expanded real-browser viewport and navigation checks still need execution. No manual validation workflow was requested.

## Local feature expansion

MD5 added with a pinned MIT library and legacy warning. Current-screen inspection and permission-based multi-display selection use browser-reported geometry only; estimated pixel dimensions are distinct from physical PPI and OS scaling. Source/target provider selectors preserve local-only navigation parsing and fail safely for opaque or unsupported formats. Real browser permission, monitor switching, MD5 worker and provider UI behavior remain acceptance tests; no project CI dispatched.

## Additional browser utilities

Added five grouped utility pages (ten requested operations), with local pinned YAML and QR decoder libraries, checked-in static routes and an in-memory Base64 Image → QR handoff. Core conversion and QR generation/decoding checks are recorded in the new regression suite. Browser permission, camera, file preview, offline and cross-tool handoff acceptance checks remain to be run. No project CI dispatched.
