import os
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = r"d:\工作\tare\AI消服\workstation"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Collect ALL console messages including errors
    console_msgs = []
    page.on("console", lambda msg: console_msgs.append(f"[{msg.type}] {msg.text}"))

    # Collect page errors
    page_errors = []
    page.on("pageerror", lambda err: page_errors.append(f"PAGE ERROR: {err}"))

    # Navigate with networkidle
    page.goto("http://localhost:5175/", wait_until="networkidle")
    page.wait_for_timeout(15000)  # 15 seconds wait

    # Check what's in the root
    root_content = page.evaluate("document.getElementById('root').innerHTML.substring(0, 5000)")
    print(f"--- Root content ---")
    print(root_content if root_content else "(EMPTY)")

    print(f"\n--- Console Messages ---")
    for msg in console_msgs:
        print(msg)

    print(f"\n--- Page Errors ---")
    for err in page_errors:
        print(err)

    # Check all element count
    all_count = page.evaluate("document.querySelectorAll('*').length")
    print(f"\nTotal elements on page: {all_count}")

    # Try to manually execute the module import
    try:
        result = page.evaluate("""
            async () => {
                try {
                    const mod = await import('/src/main.tsx');
                    return 'Module loaded: ' + Object.keys(mod).join(', ');
                } catch(e) {
                    return 'Module error: ' + e.message + '\\n' + e.stack;
                }
            }
        """)
        print(f"\n--- Manual module import result ---")
        print(result)
    except Exception as e:
        print(f"\n--- Manual module import failed ---")
        print(e)

    page.wait_for_timeout(5000)

    # Check root again
    root_content2 = page.evaluate("document.getElementById('root').innerHTML.substring(0, 5000)")
    print(f"\n--- Root content after import ---")
    print(root_content2 if root_content2 else "(EMPTY)")

    # Screenshot
    screenshot_path_1 = os.path.join(SCREENSHOT_DIR, "screenshot-antd.png")
    page.screenshot(path=screenshot_path_1, full_page=True)
    print(f"\nScreenshot saved to: {screenshot_path_1}")

    browser.close()
