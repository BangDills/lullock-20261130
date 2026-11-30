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
    mid_dusk = None
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: requests.append(request.url))
    page.goto('http://127.0.0.1:8080', wait_until='networkidle')
    page.locator('#tideglass').wait_for()
    opening_dusk = float(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--dusk')"))
    assert opening_dusk == 0
    page.screenshot(path=str(shots / '01-tideglass.jpg'), type='jpeg', quality=90)
    assert page.locator('#veil-name').inner_text() == 'THE OUTER VEIL'
    page.locator('#settle').click()
    assert 'closer' in page.locator('#guidance').inner_text()
    page.locator('#sound').click()
    assert page.locator('#sound').get_attribute('aria-pressed') == 'true'
    box = page.locator('#tideglass').bounding_box()
    x, y = box['x'] + box['width'] * .75, box['y'] + box['height'] * .5
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y - 24, steps=8)
    page.wait_for_timeout(400)
    stopped_canvas = page.locator('#tideglass').evaluate('(canvas) => canvas.toDataURL()')
    page.wait_for_timeout(300)
    assert page.locator('#tideglass').evaluate('(canvas) => canvas.toDataURL()') == stopped_canvas, 'A stationary pointer must stop rotation'
    page.mouse.up()
    for veil in range(3):
        if veil == 0:
            page.keyboard.down('ArrowLeft')
            page.wait_for_function("() => document.querySelector('#guidance').textContent.includes('found the moon')", timeout=15000)
            page.keyboard.up('ArrowLeft')
        else:
            page.locator('#assist').click()
            page.wait_for_function("() => document.querySelector('#guidance').textContent.includes('found the moon')", timeout=15000)
        page.locator('#settle').focus()
        page.keyboard.press('Enter')
        page.wait_for_function("() => document.querySelector('#settle').disabled", timeout=5000)
        if veil < 2:
            page.wait_for_function("() => !document.querySelector('#settle').disabled", timeout=10000)
        if veil == 1:
            mid_dusk = float(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--dusk')"))
            assert .4 < mid_dusk < .7
            page.screenshot(path=str(shots / '02-last-veil.jpg'), type='jpeg', quality=90)
    page.locator('#breathing').wait_for(state='visible', timeout=10000)
    page.wait_for_timeout(800)
    page.screenshot(path=str(shots / '03-breathe.jpg'), type='jpeg', quality=90)
    page.wait_for_function("() => document.querySelector('#breath-word').textContent === 'Rest here.'", timeout=25000)
    page.screenshot(path=str(shots / '04-goodnight.jpg'), type='jpeg', quality=90)
    assert not errors, errors
    assert all(url.startswith('http://127.0.0.1:8080/') for url in requests), requests
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    final_cue = page.locator('#breath-word').inner_text()
    assert all(url.startswith('http://127.0.0.1:8080/') for url in requests), requests
    final_dusk = float(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--dusk')"))
    assert final_dusk > .99
    layout = page.evaluate("""() => Object.fromEntries(['#tideglass', '#breathing', '#breath-word', '#breath-note', '#guidance', 'footer'].map(selector => { const r = document.querySelector(selector).getBoundingClientRect(); return [selector, {x:r.x, y:r.y, width:r.width, height:r.height}]; }))""")
    assert all(rect['y'] >= 0 and rect['y'] + rect['height'] <= 800 for rect in layout.values()), layout
    page.locator('#again').click()
    page.locator('#controls').wait_for(state='visible')
    assert page.locator('#veil-name').inner_text() == 'THE OUTER VEIL'
    assert 'little seam' in page.locator('#guidance').inner_text()
    page.emulate_media(reduced_motion='reduce')
    page.reload(wait_until='networkidle')
    assert page.locator('#motion').get_attribute('aria-pressed') == 'true'
    for width, height in [(600, 800), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('#settle').is_visible()
    assert not errors, errors
    assert all(url.startswith('http://127.0.0.1:8080/') for url in requests), requests
    print(json.dumps({'browser': browser.version, 'page_errors': errors, 'external_requests': 0, 'requests': requests, 'screenshots': sorted(f.name for f in shots.iterdir()), 'final_cue': final_cue, 'dimming': [opening_dusk, mid_dusk, final_dusk], 'desktop_layout': layout, 'keyboard': 'passed', 'restart': 'passed', 'reduced_motion': 'passed', 'responsive_widths': [600, 390]}))
    browser.close()
