import os
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = r"d:\工作\tare\AI消服\workstation"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Step 1: Navigate
    page.goto("http://localhost:5175/", wait_until="networkidle")
    page.wait_for_timeout(2000)

    # Step 2: Full-page screenshot
    screenshot_path_1 = os.path.join(SCREENSHOT_DIR, "screenshot-antd.png")
    page.screenshot(path=screenshot_path_1, full_page=True)
    print(f"Screenshot 1 saved to: {screenshot_path_1}")

    # Step 3: Find and click the quick action button
    # The button text is "帮我生成一组小红书种草笔记"
    # Let's list all buttons with their text
    all_buttons = page.evaluate("""
        () => {
            return Array.from(document.querySelectorAll('button')).map((btn, i) => ({
                index: i,
                text: btn.innerText.substring(0, 80),
                class: btn.className.substring(0, 100)
            }));
        }
    """)
    print("\nAll buttons:")
    for b in all_buttons:
        print(f"  [{b['index']}] {b['text']}")

    # Find the button with "小红书" text
    xhs_button = page.locator("button:has-text('小红书')")
    count = xhs_button.count()
    print(f"\nFound {count} buttons with '小红书' text")

    if count > 0:
        xhs_button.first.click()
        print("Clicked 小红书 button")
        page.wait_for_timeout(1000)

    # Check if message was sent (check for new elements)
    textarea_value = page.locator("textarea").input_value()
    print(f"Textarea value: '{textarea_value}'")

    # Wait for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    # Now try the direct approach: use useStore.setState via the module
    # We'll inject a script that imports the store and calls setState
    result = page.evaluate("""
        async () => {
            try {
                // Try to dynamically import the store module
                const mod = await import('/src/store/useStore.ts');
                if (mod.useStore) {
                    mod.useStore.setState({ inputValue: '帮我写一条小红书种草文案' });
                    return 'Store updated via dynamic import';
                }
                return 'useStore not found in module: ' + Object.keys(mod).join(', ');
            } catch(e) {
                return 'Import failed: ' + e.message;
            }
        }
    """)
    print(f"\nDynamic import result: {result}")

    page.wait_for_timeout(500)

    # Check textarea value now
    textarea_value = page.locator("textarea").input_value()
    print(f"Textarea value after store update: '{textarea_value}'")

    # Check send button
    is_enabled = page.locator("button[type='submit']").is_enabled()
    print(f"Send button enabled: {is_enabled}")

    if is_enabled:
        page.locator("button[type='submit']").click()
        print("Clicked send button")
        page.wait_for_timeout(3000)

        # Take final screenshot
        page.screenshot(path=os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png"), full_page=True)
        print("Final screenshot saved")

    browser.close()
