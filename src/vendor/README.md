# Vendored browser libraries

These checked-in files are served directly, never downloaded at runtime. Toolbox's non-commercial license does not alter their upstream MIT and Apache-2.0 licenses.

| File | Upstream version / source | Upstream Git blob SHA |
|---|---|---|
| sha256.js | [js-sha256 v0.11.1](https://github.com/emn178/js-sha256/blob/v0.11.1/build/sha256.min.js) | ed570cad9c3f3655228f5e29ef4dc5e57b23c35d |
| sha512.js | [js-sha512 v0.9.0](https://github.com/emn178/js-sha512/blob/v0.9.0/build/sha512.min.js) | 3bd376c62fda34b70ffb268a66da75bd08515720 |
| md5.js | [js-md5 v0.8.3](https://github.com/emn178/js-md5/blob/v0.8.3/build/md5.min.js) (upstream distribution header says 0.8.0) | 76bcc0cfb6cd35f634b5401e56559a44e4456eac |
| yaml.mjs | [js-yaml 4.1.1](https://github.com/nodeca/js-yaml/blob/4.1.1/dist/js-yaml.mjs) (MIT) | b87ca0e027d49bd4b2d44f4f7b188cb1c2fb606d |
| jsqr.js | [jsQR 1.4.0, pinned commit](https://github.com/cozmo/jsQR/blob/8e6a036beafa7053dd44b1b76ac578d22b1b3311/dist/jsQR.js) (Apache-2.0) | 99ea9df26907009e5553233ffe03c529c1521739 |
| qrcode.mjs | [qrcode-generator pinned commit](https://github.com/kazuhikoarase/qrcode-generator/blob/83b7e8fe3fddd3b0368dbafd6ce56995bd25e3c8/js/dist/qrcode.mjs) | 444522524987df3a4e37c2a5150dc5c8a052bd44 |

The SHA and MD5 files add a small lexical CommonJS compatibility wrapper and an ESM default export; the original minified implementation remains inside. The QR generator and YAML ESM sources are unchanged. The jsQR bundle adds a scoped CommonJS-to-ESM adapter; its upstream source is preserved inside. sha2.js and qr.js are Toolbox-owned adapters. See the adjacent LICENSE-*.txt files. To update, retrieve a reviewed pinned upstream version, retain its license, update this inventory, run the integration tests, then run the optional static maintenance script to refresh the service worker cache version. No package manager is required.
