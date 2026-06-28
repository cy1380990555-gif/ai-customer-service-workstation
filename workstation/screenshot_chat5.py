import os
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = r"d:\工作\tare\AI消服\workstation"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Collect console messages for debugging
    console_msgs = []
    page.on("console", lambda msg: console_msgs.append(f"[{msg.type}] {msg.text}"))

    # Step 1: Navigate
    page.goto("http://localhost:5175/", wait_until="networkidle")
    page.wait_for_timeout(2000)

    # Step 2: Full-page screenshot
    screenshot_path_1 = os.path.join(SCREENSHOT_DIR, "screenshot-antd.png")
    page.screenshot(path=screenshot_path_1, full_page=True)
    print(f"Screenshot 1 saved to: {screenshot_path_1}")

    # Step 3: Interact with chat
    # The textarea is a controlled React component with value={inputValue}
    # We need to use React's own event system to update the state
    # Playwright's fill() should work with React controlled components

    textarea = page.locator("textarea")

    # First, let's check if the textarea is actually focused and editable
    is_editable = textarea.is_editable()
    print(f"Textarea is editable: {is_editable}")

    # Try fill() with different approaches
    textarea.focus()
    page.wait_for_timeout(300)

    # Clear any existing content first
    textarea.clear()
    page.wait_for_timeout(200)

    # Use fill()
    textarea.fill("帮我写一条小红书种草文案")
    page.wait_for_timeout(500)

    textarea_value = textarea.input_value()
    print(f"Textarea value after fill: '{textarea_value}'")

    # If fill didn't work, try the React-aware approach
    if not textarea_value:
        print("fill() didn't work, trying React dispatch approach...")

        # Use React's internal event dispatch
        page.evaluate("""
            () => {
                const textarea = document.querySelector('textarea');
                // Set value using native setter
                const nativeSet = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
                nativeSet.call(textarea, '帮我写一条小红书种草文案');

                // Create and dispatch a React-compatible synthetic event
                // React listens for the 'input' event on the document level
                const inputEvent = new InputEvent('input', {
                    bubbles: true,
                    cancelable: true,
                    inputType: 'insertText',
                    data: '帮我写一条小红书种草文案'
                });
                textarea.dispatchEvent(inputEvent);
            }
        """)
        page.wait_for_timeout(500)
        textarea_value = textarea.input_value()
        print(f"Textarea value after React dispatch: '{textarea_value}'")

    # If still empty, try a completely different approach: use the store directly
    if not textarea_value:
        print("Trying to access Zustand store directly...")
        # The store is imported as a module, we can try to access it via window
        page.evaluate("""
            () => {
                // Try to find the store via React DevTools hook or module system
                // Zustand stores expose getState/setState
                // We can try to find it through the React fiber tree
                const textarea = document.querySelector('textarea');
                const fiberKey = Object.keys(textarea).find(k => k.startsWith('__reactFiber$'));

                if (fiberKey) {
                    let fiber = textarea[fiberKey];
                    // Walk up to find the component that has setInputValue in its hooks
                    while (fiber) {
                        const state = fiber.memoizedState;
                        let hook = state;
                        while (hook) {
                            // Check if this hook's queue has the setInputValue
                            if (hook.queue && hook.queue.lastRenderedState === '') {
                                // Found the inputValue useState hook
                                // Dispatch the action to update it
                                hook.queue.dispatch('帮我写一条小红书种草文案');
                                return 'dispatched via fiber';
                            }
                            hook = hook.next;
                        }
                        fiber = fiber.return;
                    }
                }
                return 'fiber approach failed';
            }
        """)
        page.wait_for_timeout(500)
        textarea_value = textarea.input_value()
        print(f"Textarea value after fiber dispatch: '{textarea_value}'")

    is_enabled = page.locator("button[type='submit']").is_enabled()
    print(f"Send button enabled: {is_enabled}")

    if is_enabled:
        page.locator("button[type='submit']").click()
        print("Clicked send button")
    else:
        # Force click
        page.locator("button[type='submit']").click(force=True, timeout=5000)
        print("Force clicked send button")

    # Step 4: Wait for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    # Print any console errors
    errors = [m for m in console_msgs if '[error]' in m or '[warning]' in m]
    if errors:
        print(f"\nConsole errors/warnings: {errors}")

    browser.close()
