"""Opt-in local browser smoke test against the checked-in site. No build.
Requires Python playwright and a locally installed Chromium (or Playwright Chromium).
Uses a loopback HTTP server, never real provider URLs or physical NFC hardware.
"""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
import os
import shutil

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
for file in ('sw.js', 'src/vendor/sha2.js', 'src/vendor/qr.js'):
    if not (ROOT / file).is_file():
        raise SystemExit('Missing checked-in runtime file: ' + file + '.')

with TemporaryDirectory() as tmp:
    site = Path(tmp) / 'toolbox'
    site.mkdir()
    for folder in ('assets', 'src', 'navigation', 'vpn', 'nfc', 'display', 'hash', 'encoders', 'json', 'date', 'qr', 'base64-image'):
        shutil.copytree(ROOT / folder, site / folder)
    for file in ('index.html', 'manifest.webmanifest', 'sw.js', '.nojekyll'):
        shutil.copy2(ROOT / file, site / file)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/toolbox/'
    try:
        with sync_playwright() as pw:
            options = {'headless': True}
            if os.environ.get('TOOLBOX_CHROMIUM'):
                options['executable_path'] = os.environ['TOOLBOX_CHROMIUM']
            browser = pw.chromium.launch(**options)
            context = browser.new_context(locale='en-US', color_scheme='light', viewport={'width': 390, 'height': 844})
            page = context.new_page()
            errors = []
            unexpected = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            context.on('request', lambda request: unexpected.append(request.url) if not request.url.startswith((base, 'data:', 'blob:')) else None)
            page.goto(base)
            expect(page.locator('h1')).to_have_text('Your everyday toolbox')
            expect(page.locator('.tool-card')).to_have_count(12)
            expect(page.locator('.catalog-card .tool-icon svg')).to_have_count(12)
            expect(page.locator('.catalog-card .link-button--primary')).to_have_count(12)
            expect(page.locator('.catalog-card .link-button--secondary')).to_have_count(2)
            expect(page.locator('#catalog-back')).to_be_hidden()
            for width in (320, 390, 540, 541, 768, 1120):
                page.set_viewport_size({'width': width, 'height': 844})
                sizes = page.locator('.catalog-card').evaluate_all('(cards) => cards.map(c => c.getBoundingClientRect().width)')
                assert max(sizes) - min(sizes) <= 1, (width, sizes)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
                page.get_by_role('searchbox').fill('NFC')
                expect(page.locator('.catalog-card')).to_have_count(1)
                assert abs(page.locator('.catalog-card').bounding_box()['width'] - sizes[0]) <= 1
                page.get_by_role('searchbox').fill('')
            page.set_viewport_size({'width': 390, 'height': 844})
            for slug in ('navigation', 'vpn', 'nfc', 'display', 'hash', 'encoders', 'json', 'date', 'qr', 'base64-image'):
                page.goto(base + slug + '/')
                expect(page.locator('#catalog-back')).to_be_visible()
                expect(page.locator('.tool-heading .tool-icon')).to_be_visible()
                page.locator('#catalog-back').click()
                expect(page).to_have_url(base)
                expect(page.locator('.catalog-card')).to_have_count(12)
            page.get_by_role('searchbox').fill('NFC')
            expect(page.locator('.tool-card')).to_have_count(1)
            page.locator('#theme').click()
            expect(page.locator('html')).to_have_attribute('data-theme', 'dark')
            page.reload()
            expect(page.locator('html')).to_have_attribute('data-theme', 'dark')
            page.locator('#language').click()
            expect(page.locator('html')).to_have_attribute('lang', 'ru')
            expect(page.locator('h1')).to_have_text('Инструменты на каждый день')
            page.goto(base + 'nfc/')
            expect(page.locator('#catalog-back-label')).to_have_text('К каталогу')
            page.locator('#catalog-back').click()
            page.locator('#language').click()
            page.goto(base + 'encoders/')
            page.locator('#encoding').select_option('base64')
            page.locator('#utility-input').fill('hello')
            page.get_by_role('button', name='Encode', exact=True).click()
            expect(page.locator('#output')).to_have_text('aGVsbG8=')
            page.get_by_role('button', name='Use result as input').click()
            page.get_by_role('button', name='Decode', exact=True).click()
            expect(page.locator('#output')).to_have_text('hello')
            page.goto(base + 'json/')
            page.locator('#utility-input').fill('[{"a":1},{"a":2}]')
            page.locator('#json-mode').select_option('json-table')
            page.get_by_role('button', name='Convert', exact=True).click()
            expect(page.locator('.data-table tbody tr')).to_have_count(2)
            page.goto(base + 'date/')
            page.locator('#utility-input').fill('0')
            page.get_by_role('button', name='Convert', exact=True).click()
            expect(page.locator('#output')).to_contain_text('1970-01-01T00:00:00.000Z')
            page.goto(base + 'base64-image/')
            tiny_png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0uQAAAAASUVORK5CYII='
            page.locator('#utility-input').fill(tiny_png)
            page.get_by_role('button', name='Decode / preview').click()
            expect(page.locator('.image-preview')).to_be_visible()
            page.get_by_role('button', name='Open in QR generator').click()
            expect(page).to_have_url(base + 'qr/')
            expect(page.locator('#utility-input')).to_have_value(tiny_png)
            expect(page.locator('.utility-qr')).to_be_visible()
            page.goto(base + 'display/')
            expect(page.locator('#output')).to_contain_text('91.788')
            page.locator('#w').fill('0')
            page.get_by_role('button', name='Calculate', exact=True).click()
            expect(page.locator('#status')).to_contain_text('Invalid input')
            page.goto(base + 'navigation/')
            page.locator('#nav-input').fill('https://maps.app.goo.gl/example')
            page.get_by_role('button', name='Parse', exact=True).click()
            expect(page.locator('#destination')).to_have_value('')
            page.locator('#nav-input').fill('55,37')
            page.get_by_role('button', name='Parse', exact=True).click()
            page.get_by_role('button', name='Confirm and generate links').click()
            expect(page.locator('#links').get_by_text('OsmAnd', exact=True)).to_be_visible()
            page.goto(base + 'vpn/')
            page.locator('#config').fill('vless://synthetic@example.com:443?security=reality')
            page.get_by_role('button', name='Inspect (redacted)').click()
            expect(page.locator('#output')).not_to_contain_text('synthetic')
            expect(page.locator('#output')).to_contain_text('VLESS')
            page.once('dialog', lambda dialog: dialog.accept())
            page.get_by_role('button', name='Generate sensitive QR').click()
            expect(page.locator('#qr img')).to_be_visible()
            page.locator('#config').fill('')
            expect(page.locator('#qr img')).to_have_count(0)
            page.goto(base + 'nfc/')
            page.locator('#kind').select_option('text')
            page.locator('#ndef-value').fill('Local test')
            page.get_by_role('button', name='Add record').click()
            expect(page.locator('#output')).to_contain_text('Local test')
            page.goto(base + 'hash/')
            page.locator('#file').set_input_files({'name': 'sample.txt', 'mimeType': 'text/plain', 'buffer': b'abc'})
            digest = sha256(b'abc').hexdigest()
            page.locator('#expected').fill(digest + '  sample.txt')
            page.get_by_role('button', name='Calculate', exact=True).click()
            expect(page.locator('#output')).to_have_text(digest)
            expect(page.locator('#status')).to_contain_text('Checksum matches')
            page.evaluate("Promise.race([navigator.serviceWorker.ready, new Promise((_, reject) => setTimeout(() => reject(new Error('Service worker not ready')), 15000))]).then(() => true)")
            page.reload()
            page.wait_for_function('!!navigator.serviceWorker.controller')
            context.set_offline(True)
            page.goto(base + 'display/')
            expect(page.locator('#output')).to_contain_text('91.788')
            context.set_offline(False)
            assert not errors, errors
            assert not unexpected, unexpected
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            browser.close()
            print('Browser smoke test passed (local network, mobile viewport, offline shell).')
    finally:
        server.shutdown()
        server.server_close()
