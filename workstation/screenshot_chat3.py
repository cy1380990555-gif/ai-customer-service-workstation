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

    # Step 3: Interact with chat
    # Focus the textarea and type using keyboard events
    textarea = page.locator("textarea")
    textarea.click()
    page.wait_for_timeout(500)

    # Type character by character using keyboard - this should trigger React's onKeyDown and onChange
    text = "帮我写一条小红书种草文案"
    for char in text:
        page.keyboard.press(char)
        page.wait_for_timeout(20)

    page.wait_for_timeout(500)

    # Check textarea value
    textarea_value = page.locator("textarea").input_value()
    print(f"Textarea value: '{textarea_value}'")

    # Check if send button is enabled
    is_enabled = page.locator("button[type='submit']").is_enabled()
    print(f"Send button enabled: {is_enabled}")

    if is_enabled:
        page.locator("button[type='submit']").click()
        print("Clicked send button")
    else:
        # Try pressing Enter to submit
        print("Trying Enter key to submit...")
        page.keyboard.press("Enter")
        page.wait_for_timeout(300)
        print("Pressed Enter")

    # Step 4: Wait for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    browser.close()
