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

    # Step 3: Interact with chat using Zustand store directly
    # Set the inputValue in the Zustand store
    page.evaluate("""
        () => {
            // Access Zustand store from the React component tree
            // Zustand stores are accessible via the module system
            // We need to find the store's setState function
            const textarea = document.querySelector('textarea');

            // Use React's internal property to trigger the onChange handler
            // React 18+ uses __reactFiber$ prefix
            const key = Object.keys(textarea).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
            if (key) {
                const fiber = textarea[key];
                // Walk up the fiber tree to find the component with setInputValue
                let current = fiber;
                while (current) {
                    if (current.memoizedState && current.memoizedState.queue) {
                        // Found a useState hook
                        break;
                    }
                    current = current.return;
                }
            }

            // Alternative: directly dispatch input event with the right data
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
            nativeInputValueSetter.call(textarea, '帮我写一条小红书种草文案');
            textarea.dispatchEvent(new InputEvent('input', { bubbles: true, data: '帮我写一条小红书种草文案', inputType: 'insertText' }));
        }
    """)
    page.wait_for_timeout(500)

    # Check textarea value
    textarea_value = page.locator("textarea").input_value()
    print(f"Textarea value after InputEvent: '{textarea_value}'")

    # Check if send button is enabled
    is_enabled = page.locator("button[type='submit']").is_enabled()
    print(f"Send button enabled: {is_enabled}")

    # If still not working, try the keyboard approach with focus
    if not is_enabled:
        textarea = page.locator("textarea")
        textarea.focus()
        page.wait_for_timeout(200)
        # Type using page.keyboard which sends real keyboard events
        page.keyboard.insert_text("帮我写一条小红书种草文案")
        page.wait_for_timeout(500)
        textarea_value = page.locator("textarea").input_value()
        print(f"Textarea value after insert_text: '{textarea_value}'")
        is_enabled = page.locator("button[type='submit']").is_enabled()
        print(f"Send button enabled after insert_text: {is_enabled}")

    if is_enabled:
        page.locator("button[type='submit']").click()
        print("Clicked send button")
    else:
        # Last resort: force click
        print("Force clicking send button...")
        page.locator("button[type='submit']").click(force=True, timeout=5000)
        print("Force clicked send button")

    # Step 4: Wait for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    browser.close()
