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
    page_errors = []
    page.on("pageerror", lambda err: page_errors.append(f"PAGE ERROR: {err}"))

    # Navigate
    page.goto("http://localhost:5175/", wait_until="networkidle")
    page.wait_for_timeout(5000)

    # Check root content
    root_content = page.evaluate("document.getElementById('root').innerHTML.substring(0, 500)")
    print(f"Root content (first 500): {root_content[:200] if root_content else '(EMPTY)'}")

    # Check for errors
    print(f"\nPage errors: {page_errors}")
    print(f"Console errors: {[m for m in console_msgs if '[error]' in m]}")

    # Count elements
    all_count = page.evaluate("document.querySelectorAll('*').length")
    print(f"Total elements: {all_count}")

    # Check Ant Design indicators
    ant_count = page.evaluate("document.querySelectorAll('[class*=\"ant-\"]').length")
    print(f"Ant Design elements: {ant_count}")

    # Full-page screenshot
    screenshot_path_1 = os.path.join(SCREENSHOT_DIR, "screenshot-antd.png")
    page.screenshot(path=screenshot_path_1, full_page=True)
    print(f"\nScreenshot 1 saved to: {screenshot_path_1}")

    # Find chat input elements
    textareas = page.locator("textarea").all()
    inputs = page.locator("input[type='text'], input:not([type])").all()
    content_editable = page.locator("[contenteditable='true']").all()
    buttons = page.locator("button").all()

    print(f"\nTextareas: {len(textareas)}")
    print(f"Text inputs: {len(inputs)}")
    print(f"ContentEditable: {len(content_editable)}")
    print(f"Buttons: {len(buttons)}")

    # Detailed info about inputs and buttons
    all_inputs_info = page.evaluate("""
        () => {
            const all = document.querySelectorAll('input, textarea, [contenteditable], [role="textbox"]');
            return Array.from(all).map(el => ({
                tag: el.tagName,
                type: el.type || '',
                placeholder: el.placeholder || '',
                class: el.className.substring(0, 100),
                role: el.getAttribute('role') || ''
            }));
        }
    """)
    print(f"\nAll input-like elements: {all_inputs_info}")

    for i, btn in enumerate(buttons):
        text = btn.inner_text()[:50] if btn.inner_text() else ""
        btn_class = btn.get_attribute("class") or ""
        aria_label = btn.get_attribute("aria-label") or ""
        print(f"  button[{i}]: text='{text}', class='{btn_class[:80]}', aria-label='{aria_label}'")

    browser.close()
