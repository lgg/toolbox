<p align="center">
  <img src="assets/icon.svg" alt="Toolbox logo" width="160"/>
</p>

<h1 align="center">Toolbox</h1>

<p align="center">
  <strong>Everyday browser utilities. Private by design.</strong>
</p>

<p align="center">
  <a href="https://lgg.github.io/toolbox/"><img src="https://img.shields.io/badge/Open-Toolbox-2459c4?style=for-the-badge" alt="Open Toolbox"/></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Non--commercial-lightgrey" alt="Non-commercial source license"/></a>
  <a href="https://github.com/lgg/toolbox/commits/master"><img src="https://img.shields.io/github/last-commit/lgg/toolbox" alt="Last commit"/></a>
  <img src="https://img.shields.io/badge/Platform-Web-2459c4" alt="Web platform"/>
  <img src="https://img.shields.io/badge/Processing-Local-2e7d52" alt="Local processing"/>
  <a href="#contributing"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PRs welcome"/></a>
</p>

<p align="center">
  <a href="https://lgg.github.io/toolbox/">Web app</a> ·
  <a href="README-ru.md">Русская версия</a> ·
  <a href="#tools">Tools</a> ·
  <a href="#self-hosting">Self-hosting</a>
</p>

A collection of practical utilities for navigation, networking, NFC, displays, file integrity, text, structured data and QR codes. Open the website, choose a tool and get to work — no account, installation or backend required.

## Tools

| Tool | What it does |
| --- | --- |
| [**Navigation Links**](https://lgg.github.io/toolbox/navigation/) | Convert places and routes between map services. Choose a source and target app, copy links, generate QR codes or save shortcuts. |
| [**VPN / Proxy Inspector**](https://lgg.github.io/toolbox/vpn/) | Inspect VLESS, VMess, Shadowsocks, Trojan, Hysteria2, TUIC v5, WireGuard and AmneziaWG configurations. Secrets are masked by default. |
| [**NFC NDEF**](https://lgg.github.io/toolbox/nfc/) | Build and decode URL, text, Wi-Fi, vCard and custom MIME records. Import/export binary or hex data; read and write compatible tags with Web NFC. |
| [**Display PPI / DPI**](https://lgg.github.io/toolbox/display/) | Calculate pixel density, physical dimensions, aspect ratio, logical resolution and Android dp. Inspect the current screen or choose a connected monitor where supported. |
| [**File Checksums**](https://lgg.github.io/toolbox/hash/) | Calculate SHA-256, SHA-512 and MD5 locally, compare checksums and export results. Large files are processed in chunks. |

| [**Encoder / Decoder**](https://lgg.github.io/toolbox/encoders/) | URL, Base64, HTML entities and text escape / unescape. |
| [**JSON / YAML / Table**](https://lgg.github.io/toolbox/json/) | Format and validate JSON, convert JSON ↔ YAML and JSON ↔ typed CSV tables. |
| [**Date Converter**](https://lgg.github.io/toolbox/date/) | Unix seconds/milliseconds, ISO 8601, UTC and local time. |
| [**QR Code Generator & Reader**](https://lgg.github.io/toolbox/qr/) | Create QR images and decode local image files or camera frames. |
| [**Base64 Image**](https://lgg.github.io/toolbox/base64-image/) | Encode and decode images; send the complete Base64 directly to the QR generator. |

### Supported map services

Google Maps · Yandex Maps · Yandex Navigator · 2GIS · Apple Maps · Waze · OpenStreetMap · OsmAnd · HERE WeGo · Android `geo:`

### More tools

| Tool | Description | Source |
| --- | --- | --- |
| [Days of Your Life](https://lgg.github.io/days-of-your-life/) | Visual life calendar. | [GitHub](https://github.com/lgg/days-of-your-life) |
| [Plain Text to Bookmarks](https://lgg.github.io/plain-text-to-bookmarks/) | Convert and organize bookmarks across TXT, HTML, CSV and JSON. | [GitHub](https://github.com/lgg/plain-text-to-bookmarks) |

## Features

- **Local-first:** files, VPN credentials and NFC data are processed in your browser.
- **No accounts or analytics:** no uploads, tracking scripts or server-side processing.
- **Responsive interface:** desktop, tablet and mobile layouts, English and Russian, light and dark themes.
- **Offline-ready PWA:** install on compatible devices and use cached utilities after the initial load.
- **Build-free:** plain HTML, CSS and JavaScript with checked-in libraries. No package installation or compilation to serve the website.

## Self-hosting

Clone the repository and serve it with any static HTTP server. For example:

```sh
git clone https://github.com/lgg/toolbox.git
cd toolbox
python -m http.server 4173 --bind 127.0.0.1
```

Open [localhost:4173](http://127.0.0.1:4173/).

For GitHub Pages, use **Deploy from a branch → master → / (root)**. For other hosts, serve the repository's static files over HTTPS. No build step is required.

## Documentation

| Document | Contents |
| --- | --- |
| [Usage & compatibility](docs/usage.md) | Supported formats, browser requirements, privacy and limitations. |
| [Development](docs/development.md) | Local development, maintenance, self-hosting and testing. |
| [Verification](docs/verification.md) | Acceptance checklist and known testing gaps. |
| [Third-party libraries](src/vendor/README.md) | Vendored dependencies, versions and licenses. |

## Contributing

Bug reports, tool ideas and pull requests are welcome. Use [Issues](https://github.com/lgg/toolbox/issues) for feedback. Please keep new features local-first and bilingual, and include regression tests where applicable.

## License

[Toolbox Non-Commercial Source License 1.0](LICENSE). Personal and other non-commercial use, modification and redistribution are permitted under its terms. Commercial use requires separate written permission. Third-party libraries retain their own licenses.

<p align="center">
  <a href="https://github.com/lgg/toolbox">Toolbox on GitHub</a> ·
  <a href="https://github.com/lgg/android-power-user-toolkit">Android Power User Toolkit</a>
</p>
