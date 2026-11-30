import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
shots = root / 'screenshots'
shots.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=1)
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: requests.append(request.url))
    page.goto('http://127.0.0.1:8080', wait_until='networkidle')
    page.locator('#tideglass').wait_for()
    page.screenshot(path=str(shots / '01-tideglass.jpg'), type='jpeg', quality=90)
    assert page.locator('#veil-name').inner_text() == 'THE OUTER VEIL'
    page.locator('#settle').click()
    assert 'closer' in page.locator('#guidance').inner_text()
    page.locator('#sound').click()
    assert page.locator('#sound').get_attribute('aria-pressed') == 'true'
    for veil in range(3):
        page.locator('#assist').click()
        page.wait_for_function("() => document.querySelector('#guidance').textContent.includes('found the moon')", timeout=15000)
        page.locator('#settle').click()
        if veil < 2:
            page.wait_for_function("() => !document.querySelector('#settle').disabled", timeout=10000)
        if veil == 1:
            page.screenshot(path=str(shots / '02-last-veil.jpg'), type='jpeg', quality=90)
    page.locator('#breathing').wait_for(state='visible', timeout=10000)
    page.wait_for_timeout(800)
    page.screenshot(path=str(shots / '03-breathe.jpg'), type='jpeg', quality=90)
    page.wait_for_function("() => document.querySelector('#breath-word').textContent === 'Rest here.'", timeout=25000)
    page.screenshot(path=str(shots / '04-goodnight.jpg'), type='jpeg', quality=90)
    assert not errors, errors
    assert all(url.startswith('http://127.0.0.1:8080/') for url in requests), requests
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    print(json.dumps({'browser': browser.version, 'page_errors': errors, 'external_requests': 0, 'requests': requests, 'screenshots': sorted(f.name for f in shots.iterdir()), 'final_cue': page.locator('#breath-word').inner_text()}))
    browser.close()
