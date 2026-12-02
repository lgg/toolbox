# Verification and remaining acceptance checks

## Local verification

- `npm test`: 257 passing checks (2026-12-02), including logic, regression fixtures, mocked preference/service worker and NFC session events, static route preparation and link-checker logic. Hash orchestration uses a Node crypto reference, not the browser hash dependency.
- `node --check`: JavaScript syntax. `npm run prepare:static`: generates the six static pages, assets and manifest without bundling vendor dependencies.
- `npm run build` and `node --test tests/dependencies.integration.mjs`: require dependency installation. Do not report these passed unless executed.
- Browser, actual offline service worker, accessibility, mobile and physical NFC tests: pending. Chromium navigation was blocked by the execution environment; dependency installation failed due to unavailable npm DNS. Neither the full build nor live-link reachability is verified. No GitHub Actions runs were requested. The `scripts/browser-smoke.py` and manual workflow were syntax/structure checked, not executed with a full build. The local offline lockfile attempt failed with ENOTCACHED; no lockfile was fabricated.

## Issue checklist

| Issue | Implemented in source | Pending before closure |
|---|---|---|
| #1 | Shell, metadata-driven bilingual category directory/search, keyboard skip link, localized document metadata, themes, EN/RU controls, static pages build, PWA manifest/scoped cache, manual-only workflow, non-commercial license | Reference icon markup compared and matched; localized known errors/warnings and privacy lifecycle added. Pending lockfile, actual build, real browser/keyboard/mobile and translation checks, deployment. Optional share target: #8. |
| #2 | Local parser, provider link generation (including modern Apple waypoints and native Navigator round-trip), manual expansion and confirmation, QR/copy/share/export, fragment-based route shortcuts | Real device samples, redirect/provider HTTP checks and compatibility matrix. Ambiguous links rejected or kept opaque; route mode warning included. Optional package-specific intents, share target, geocoding and advanced route option mapping: #8. |
| #3 | Six URI families (including Hysteria2 multi-port/Realm and TUIC v5), WireGuard/AmneziaWG .conf inspection, redaction, QR, copy, export | Real bundled QR test, real client interoperability checks. Source audit and common AmneziaWG numeric/range validation completed; additional variants: #9. |
| #4 | NDEF URI/text/WSC/vCard/MIME, binary/hex import/export, multiple records, Web NFC permission/confirmation/cancel, supported Web NFC record import | Mocked capacity/permission/cancellation and confirmation tests pass; 1 MiB/256-record bounds, record IDs and WPA key format checks pass; WSC field decoder implemented; physical reader interoperability, UI tests and tag compatibility pending |
| #5 | PPI, unit conversion preserving physical size, aspect, scale, dp, independent inverse resolution units and platform/virtual-display presets | Browser accessibility and live form behavior; extreme inputs covered locally. |
| #6 | Chunking and cancellation worker, SHA-256/512 integration, checksum-file-line validation/export | 64 MiB virtual-file test verifies bounded 1 MiB reads with a reference digest; bundled hash implementation integration and actual worker/browser large-file tests; optional legacy and signing mode evaluation: #9. |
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
- SHA-1/MD5 and APK/APKS signing-certificate parsing remain deliberately out of scope for the initial release. The latter requires ZIP/signature verification and a trust model distinct from a checksum.

## Geocoding evaluation (2026-12-02)

- Public OSMF Nominatim is not suitable for this generic toolbox under its [usage policy](https://operations.osmfoundation.org/policies/nominatim/); do not integrate it.
- Geoapify offers a browser-capable REST service with configurable CORS, an API key, quotas and attribution requirements. See [API documentation](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/), [key restrictions](https://myprojects.geoapify.com/help/api-keys/) and [pricing](https://www.geoapify.com/pricing/). An optional future integration would require the user's own restricted key, explicit one-query consent, provider attribution and a candidate confirmation screen. Do not bundle a key or send a complete share link to the geocoder. Actual CORS and privacy terms must be verified before enabling it.
- Self-hosted [Pelias](https://pelias.github.io/pelias/) requires a separate indexed geocoder service and operator-managed data, outside the static Pages architecture. A separately approved deployment may be considered later. A geocoder cannot resolve arbitrary opaque provider share IDs.
- Decision: keep the current local manual coordinate/address workflow and strict `connect-src 'self'`. No external geocoding or redirect resolution enabled without an explicit design decision and verified provider policy.

## MVP source freeze and acceptance sequence

The original seven issues remain open for acceptance; the source implementation of their required MVP features is ready for integration testing. Optional next-version integrations and compatibility work are explicitly separated in #8 and #9. This is not a claim that the full build, browsers, physical devices, or publication have passed. Do not declare release readiness before verification.

1. When explicitly authorized, run the manual workflow with `publish=false` and `browser_smoke=true`. If the lockfile is absent, it will generate and return `dependency-lock-for-review` before using `npm ci`. Review and commit the exact generated lockfile; no automatic commit or publication.
2. Confirm unit tests, real npm bundles, SHA-256/512 integration, QR, live public links and actual Chromium smoke tests; fix any failures. Repeat with the committed lockfile.
3. Run the remaining device/browser matrix (including actual Android NFC, navigation handoff, Safari/iOS, keyboard and translation checks). Record results and resolve defects.
4. Only after approval and acceptance, dispatch `publish=true`; the workflow requires a committed lockfile and runs the browser tests. Verify the live Pages URL before closing the original acceptance issues.

The workflow still has only `workflow_dispatch`; no push, pull-request or scheduled CI.
