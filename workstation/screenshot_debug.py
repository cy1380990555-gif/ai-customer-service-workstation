import os
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = r"d:\工作\tare\AI消服\workstation"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Collect console messages
    console_msgs = []
    page.on("console", lambda msg: console_msgs.append(f"[{msg.type}] {msg.text}"))

    # Collect network errors
    network_errors = []
    page.on("requestfailed", lambda req: network_errors.append(f"FAILED: {req.url} - {req.failure}"))

    # Collect responses with errors
    response_statuses = []
    page.on("response", lambda resp: response_statuses.append(f"{resp.status} {resp.url}") if resp.status >= 400 else None)

    # Navigate
    page.goto("http://localhost:5175/", wait_until="load")
    page.wait_for_timeout(10000)  # Wait 10 seconds for JS to execute

    # Check page content
    body_html = page.evaluate("document.body.innerHTML.substring(0, 5000)")
    print(f"--- Body HTML ---")
    print(body_html)

    print(f"\n--- Console Messages ---")
    for msg in console_msgs:
        print(msg)

    print(f"\n--- Network Errors ---")
    for err in network_errors:
        print(err)

    print(f"\n--- HTTP Error Responses ---")
    for resp in response_statuses:
        print(resp)

    # Check all script tags
    scripts = page.evaluate("""
        () => {
            return Array.from(document.querySelectorAll('script')).map(s => ({
                src: s.src || '(inline)',
                type: s.type || 'default',
                loaded: !!(s.src ? false : true)
            }));
        }
    """)
    print(f"\n--- Script tags ---")
    for s in scripts:
        print(s)

    # Check if main.tsx loaded
    main_tsx_status = page.evaluate("""
        () => {
            const scripts = document.querySelectorAll('script[src*="main"]');
            return Array.from(scripts).map(s => s.src);
        }
    """)
    print(f"\n--- Main script sources ---")
    print(main_tsx_status)

    # Try to check if Vite dev server is responding
    vite_status = page.evaluate("""
        () => {
            return fetch('/src/main.tsx').then(r => r.status).catch(e => 'ERROR: ' + e.message);
        }
    """)
    print(f"\n--- Fetch /src/main.tsx status ---")
    print(vite_status)

    # Screenshot anyway
    screenshot_path_1 = os.path.join(SCREENSHOT_DIR, "screenshot-antd.png")
    page.screenshot(path=screenshot_path_1, full_page=True)
    print(f"\nScreenshot saved to: {screenshot_path_1}")

    browser.close()
