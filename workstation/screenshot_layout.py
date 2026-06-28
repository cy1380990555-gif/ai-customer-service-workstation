from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto('http://localhost:5175/')
    page.wait_for_load_state('networkidle')
    # Wait a bit more for any lazy-loaded content
    page.wait_for_timeout(2000)
    page.screenshot(path='d:/工作/tare/AI消服/workstation/screenshot-layout.png', full_page=True)
    browser.close()
    print("Screenshot saved successfully!")
