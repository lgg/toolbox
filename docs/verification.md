# Verification and remaining acceptance checks

## Local verification

- `npm test`: 179 passing checks (2026-12-02), including logic, regression fixtures, mocked preference/service worker and NFC session events, static route preparation and link-checker logic. Hash orchestration uses a Node crypto reference, not the browser hash dependency.
- `node --check`: JavaScript syntax. `npm run prepare:static`: generates the six static pages, assets and manifest without bundling vendor dependencies.
- `npm run build` and `node --test tests/dependencies.integration.mjs`: require dependency installation. Do not report these passed unless executed.
- Browser, actual offline service worker, accessibility, mobile and physical NFC tests: pending. Chromium navigation was blocked by the execution environment; dependency installation failed due to unavailable npm DNS. Neither the full build nor live-link reachability is verified. No GitHub Actions runs were requested. The opt-in `scripts/browser-smoke.py` was syntax-checked, not executed with a full build.

## Issue checklist

| Issue | Implemented in source | Pending before closure |
|---|---|---|
| #1 | Shell, metadata-driven bilingual category directory/search, keyboard skip link, localized document metadata, themes, EN/RU controls, static pages build, PWA manifest/scoped cache, manual-only workflow, non-commercial license | Reference icon markup compared and matched; pending actual build, lockfile, execution of added browser smoke test, keyboard/mobile accessibility tests, translation parity, privacy-safe share target, deployment |
| #2 | Local parser, provider link generation (including modern Apple waypoints and native Navigator round-trip), manual expansion and confirmation, QR/copy/share/export, fragment-based route shortcuts | Real device samples and redirects, provider matrix, official links review, package-specific Android intent and optional share target, geocoder evaluation, HERE (OsmAnd and geo: supported in source) |
| #3 | Five URI families (including single-port Hysteria2), redaction, QR, copy, export | More format fixtures, security review, real bundled QR test, WireGuard/AmneziaWG/TUIC implementation, Hysteria2 hopping/realm formats |
| #4 | NDEF URI/text/WSC/vCard/MIME, binary/hex import/export, multiple records, Web NFC permission/confirmation/cancel, supported Web NFC record import | Mocked capacity/permission/cancellation and confirmation tests pass; WSC field decoder implemented; physical reader interoperability, UI tests and tag compatibility pending |
| #5 | PPI, unit conversion preserving physical size, aspect, scale, dp, independent inverse resolution units and platform/virtual-display presets | browser accessibility and extreme-input tests |
| #6 | Chunking and cancellation worker, SHA-256/512 integration, checksum-file-line validation/export | Bundled hash implementation integration and actual worker/browser large-file tests; optional legacy and signing mode evaluation |
| #7 | External cards, source links, README | Canonical URL verified against upstream README and source redirect; manual link-check script added; actual HTTP reachability pending |

## Provider decisions

Google Maps URLs: https://developers.google.com/maps/documentation/urls/get-started (api=1, encoded parameters, maximum 2048 characters). Yandex Navigator: https://yandex.ru/dev/navigator/doc/ru/concepts/navigator-url-params (coordinate-only routing, native launch restrictions apply). See original issue #2 for provider licensing and CORS references. No bypass or signing credentials. No geocoding in this implementation. A viewport is not a confirmed pin. Apple unified URLs: https://developer.apple.com/documentation/mapkit/unified-map-urls (iOS 18.4+, macOS 15.4+; repeated `waypoint` parameters); single-stop legacy links remain available. Yandex Maps web route examples document coordinate pairs, not free-text addresses: https://yandex.ru/blog/mapsapi/kak-sformirovat-ssylku-na-yandeks-karty. Until device verification, no text-based Yandex route URL is emitted. Waze deep links: https://developers.google.com/waze/deeplinks.

## Privacy-first share-target decision

The optional PWA share target is deferred until a tested service-worker-only handoff is available. A GET-based share target may put a shared address or link in the hosting request and browser history, while a static host cannot process POST without a service worker. Do not silently relax the no-upload requirement. Manual paste remains supported.

## Browser/device matrix (not yet executed)

- Chromium desktop / Firefox / Safari: home, refresh on tool URL, theme/language, keyboard, clipboard failure, local QR and hash, offline reload, service worker scope.
- Chrome Android: native provider handoff with/without installed apps; Web NFC unsupported/denied/aborted/small tag/valid tag; confirm no writes occur without confirmation.
- Safari iOS: offline builder, external link handoff, clipboard/share permissions.
- GitHub Pages: `/toolbox/` path, external canonical links, direct page load, no requests to external hosts except deliberate navigation; ensure no other origin project's caches are deleted.

## Follow-up format decisions

- OsmAnd documented `pin`, `start` and `finish` links and Android `geo:` links are supported: https://osmand.net/docs/technical/algorithms/osmand-intents/. Ambiguous `geo:` searches with nonzero map center are not interpreted as pins. HERE requires its own confirmed link fixtures; no guessed URLs are emitted.
- Hysteria2 official URI documentation: https://hysteria.network/docs/developers/URI-Scheme/. Single-port `hy2`/`hysteria2` links work; port hopping and realm variants need separate parsing. WireGuard configuration is section-based (https://www.wireguard.com/quickstart/); AmneziaWG has version-specific extensions (https://docs.amnezia.org/documentation/amnezia-wg/). TUIC protocol specification does not establish one interoperable share URI across clients (https://github.com/tuic-protocol/tuic); defer until client fixtures are collected.
- Web NFC converts supported browser records to NDEF with explicit errors for unknown record types and invalid binary IDs. Text encoding can be normalized; it is not raw tag backup. Reference: https://developer.mozilla.org/en-US/docs/Web/API/NDEFRecord.
- SHA-1/MD5 and APK/APKS signing-certificate parsing remain deliberately out of scope for the initial release. The latter requires ZIP/signature verification and a trust model distinct from a checksum.
