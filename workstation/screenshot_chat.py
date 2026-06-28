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
    # Use Playwright's fill() which properly triggers React's onChange in modern Playwright
    textarea = page.locator("textarea")
    textarea.click()
    page.wait_for_timeout(300)

    # Use fill() - Playwright's fill() is designed to work with React
    textarea.fill("帮我写一条小红书种草文案")
    page.wait_for_timeout(500)

    # Check textarea value
    textarea_value = textarea.input_value()
    print(f"Textarea value: {textarea_value}")

    # Check if send button is enabled
    is_enabled = page.locator("button[type='submit']").is_enabled()
    print(f"Send button enabled: {is_enabled}")

    if is_enabled:
        page.locator("button[type='submit']").click()
        print("Clicked send button")
    else:
        # Try dispatching React synthetic event via __reactFiber
        print("Send button still disabled, trying alternative approach...")
        # Directly submit the form via JS
        page.evaluate("""
            () => {
                const form = document.querySelector('form');
                if (form) {
                    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                }
            }
        """)
        print("Dispatched form submit event")

    # Step 4: Wait for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    # Check if there are any new messages in the chat
    messages = page.evaluate("""
        () => {
            const msgElements = document.querySelectorAll('[class*="message"], [class*="Message"], [class*="bubble"], [class*="Bubble"]');
            return msgElements.length;
        }
    """)
    print(f"Message/bubble elements: {messages}")

    browser.close()
