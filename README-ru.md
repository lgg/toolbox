<p align="center">
  <img src="assets/icon.svg" alt="Логотип Toolbox" width="160"/>
</p>

<h1 align="center">Toolbox</h1>

<p align="center">
  <strong>Инструменты на каждый день. С заботой о приватности.</strong>
</p>

<p align="center">
  <a href="https://lgg.github.io/toolbox/"><img src="https://img.shields.io/badge/%D0%9E%D1%82%D0%BA%D1%80%D1%8B%D1%82%D1%8C-Toolbox-2459c4?style=for-the-badge" alt="Открыть Toolbox"/></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Non--commercial-lightgrey" alt="Некоммерческая лицензия"/></a>
  <a href="https://github.com/lgg/toolbox/commits/master"><img src="https://img.shields.io/github/last-commit/lgg/toolbox" alt="Последний коммит"/></a>
  <img src="https://img.shields.io/badge/Platform-Web-2459c4" alt="Веб-платформа"/>
  <img src="https://img.shields.io/badge/Processing-Local-2e7d52" alt="Локальная обработка"/>
  <a href="#участие-в-проекте"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PR приветствуются"/></a>
</p>

<p align="center">
  <a href="https://lgg.github.io/toolbox/">Веб-приложение</a> ·
  <a href="README.md">English</a> ·
  <a href="#инструменты">Инструменты</a> ·
  <a href="#самостоятельное-размещение">Размещение</a>
</p>

Набор практичных браузерных утилит для навигации, сетевых конфигураций, NFC, экранов, проверки файлов, текста, структурированных данных и QR-кодов. Откройте сайт, выберите инструмент и пользуйтесь — без регистрации, установки и серверной части.

## Инструменты

| Инструмент | Возможности |
| --- | --- |
| [**Навигационные ссылки**](https://lgg.github.io/toolbox/navigation/) | Перенос мест и маршрутов между картами. Выбор исходного и целевого приложения, копирование ссылок, QR-коды и закладки. |
| [**Анализатор VPN / Proxy**](https://lgg.github.io/toolbox/vpn/) | Разбор VLESS, VMess, Shadowsocks, Trojan, Hysteria2, TUIC v5, WireGuard и AmneziaWG. Секреты скрыты по умолчанию. |
| [**NFC NDEF**](https://lgg.github.io/toolbox/nfc/) | Создание и разбор URL, текстовых, Wi-Fi, vCard и MIME-записей. Импорт и экспорт бинарных и hex-данных; чтение и запись совместимых меток через Web NFC. |
| [**Экран: PPI / DPI**](https://lgg.github.io/toolbox/display/) | Расчёт плотности пикселей, физических размеров, пропорций, логического разрешения и Android dp. Информация о текущем экране и выбор монитора при поддержке браузером. |
| [**Хеши файлов**](https://lgg.github.io/toolbox/hash/) | Локальный расчёт SHA-256, SHA-512 и MD5, сравнение и экспорт контрольных сумм. Большие файлы обрабатываются частями. |

| [**Кодирование / декодирование**](https://lgg.github.io/toolbox/encoders/) | URL, Base64, HTML-сущности и экранирование текста. |
| [**JSON / YAML / таблицы**](https://lgg.github.io/toolbox/json/) | Форматирование и проверка JSON, JSON ↔ YAML и JSON ↔ типизированные CSV-таблицы. |
| [**Дата и время**](https://lgg.github.io/toolbox/date/) | Unix в секундах и миллисекундах, ISO 8601, UTC и местное время. |
| [**QR: генератор и сканер**](https://lgg.github.io/toolbox/qr/) | Создание QR-кодов и распознавание из файла или камеры. |
| [**Base64 изображения**](https://lgg.github.io/toolbox/base64-image/) | Кодирование и декодирование изображений; передача полного Base64 прямо в генератор QR. |

### Поддерживаемые картографические сервисы

Google Maps · Яндекс Карты · Яндекс Навигатор · 2GIS · Apple Maps · Waze · OpenStreetMap · OsmAnd · HERE WeGo · Android `geo:`

### Дополнительные инструменты

| Инструмент | Описание | Исходный код |
| --- | --- | --- |
| [Дни твоей жизни](https://lgg.github.io/days-of-your-life/) | Визуальный календарь жизни. | [GitHub](https://github.com/lgg/days-of-your-life) |
| [Текст в закладки](https://lgg.github.io/plain-text-to-bookmarks/) | Конвертация и организация закладок в TXT, HTML, CSV и JSON. | [GitHub](https://github.com/lgg/plain-text-to-bookmarks) |

## Особенности

- **Локальная обработка:** файлы, VPN-конфигурации и NFC-данные обрабатываются в браузере.
- **Без аккаунтов и аналитики:** без отправки файлов, скриптов отслеживания и серверной обработки.
- **Адаптивный интерфейс:** ПК, планшеты и смартфоны, русский и английский языки, светлая и тёмная темы.
- **PWA с офлайн-режимом:** установка на совместимые устройства и использование кешированных утилит после первого открытия.
- **Без обязательной сборки:** обычные HTML, CSS и JavaScript, локальные библиотеки в репозитории. Для размещения сайта не нужны npm и компиляция.

## Самостоятельное размещение

Клонируйте репозиторий и запустите любой статический HTTP-сервер. Например:

```sh
git clone https://github.com/lgg/toolbox.git
cd toolbox
python -m http.server 4173 --bind 127.0.0.1
```

Откройте [localhost:4173](http://127.0.0.1:4173/).

Для GitHub Pages выберите **Deploy from a branch → master → / (root)**. На других хостингах достаточно разместить статические файлы по HTTPS. Сборка не требуется.

## Документация

| Документ | Содержание |
| --- | --- |
| [Использование и совместимость](docs/usage.md) | Форматы, требования браузеров, приватность и ограничения. |
| [Разработка](docs/development.md) | Локальный запуск, обслуживание, размещение и тестирование. |
| [Проверки](docs/verification.md) | Матрица проверок и оставшиеся этапы приёмки. |
| [Сторонние библиотеки](src/vendor/README.md) | Включённые зависимости, версии и лицензии. |

Техническая документация ведётся на английском.

## Участие в проекте

Предложения, сообщения об ошибках и pull request приветствуются. Используйте [Issues](https://github.com/lgg/toolbox/issues). Новые функции должны по возможности работать локально, поддерживать оба языка и сопровождаться регрессионными тестами.

## Лицензия

[Toolbox Non-Commercial Source License 1.0](LICENSE). Личное и иное некоммерческое использование, модификация и распространение разрешены на условиях лицензии. Коммерческое использование требует отдельного письменного разрешения. Сторонние библиотеки сохраняют свои лицензии.

<p align="center">
  <a href="https://github.com/lgg/toolbox">Toolbox на GitHub</a> ·
  <a href="https://github.com/lgg/android-power-user-toolkit">Android Power User Toolkit</a>
</p>
