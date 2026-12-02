# Verification and remaining acceptance checks

## Local verification

- `npm test`: pure logic and hash orchestration with Node crypto reference, not the browser hash dependency. 
- `node --check`: JavaScript syntax.
- `npm run build` and `node --test tests/dependencies.integration.mjs`: require dependency installation. Do not report these passed unless executed.
- Browser, offline service worker, accessibility, mobile and physical NFC tests: pending.

## Issue checklist

| Issue | Implemented in source | Pending before closure |
|---|---|---|
| #1 | Shell, category directory, themes, EN/RU controls, static pages build, PWA manifest/scoped cache, manual-only workflow, non-commercial license | Reference header exact comparison, actual build, lockfile, browser/keyboard/mobile accessibility tests, translation parity, share target, deployment |
| #2 | Local parser, provider link generation, manual expansion and confirmation, QR/copy/share/export | Real device samples and redirects, provider matrix, official links review, Android intent and optional shortcut/share target, geocoder evaluation, HERE/OsmAnd |
| #3 | Four URI families, redaction, QR, copy, export | More format fixtures, security review, real bundled QR test, follow-up protocol evaluation |
| #4 | NDEF URI/text/WSC/vCard/MIME, binary/hex, multiple records, Web NFC permission/confirmation/cancel | Device capacity/permission tests, WSC field decoder/interoperability, UI tests and tag compatibility |
| #5 | PPI, units, aspect, scale, dp, inverse resolution and presets | Expanded platform/virtual-display presets, browser accessibility and extreme-input tests |
| #6 | Chunking and cancellation worker, SHA-256/512 integration, checksum validation/export | Bundled hash implementation integration and actual worker/browser large-file tests; optional legacy and signing mode evaluation |
| #7 | External cards, source links, README | Canonical URL and redirect verification, link checks |

## Provider decisions

Google Maps URLs: https://developers.google.com/maps/documentation/urls/get-started (api=1, encoded parameters, maximum 2048 characters). Yandex Navigator: https://yandex.ru/dev/navigator/doc/ru/concepts/navigator-url-params (coordinate-only routing, native launch restrictions apply). See original issue #2 for provider licensing and CORS references. No bypass or signing credentials. No geocoding in this implementation. A viewport is not a confirmed pin.

## Browser/device matrix (not yet executed)

- Chromium desktop / Firefox / Safari: home, refresh on tool URL, theme/language, keyboard, clipboard failure, local QR and hash, offline reload, service worker scope.
- Chrome Android: native provider handoff with/without installed apps; Web NFC unsupported/denied/aborted/small tag/valid tag; confirm no writes occur without confirmation.
- Safari iOS: offline builder, external link handoff, clipboard/share permissions.
- GitHub Pages: `/toolbox/` path, external canonical links, direct page load, no requests to external hosts except deliberate navigation; ensure no other origin project's caches are deleted.
