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
    # Try to find Zustand store through React fiber tree
    result = page.evaluate("""
        () => {
            const textarea = document.querySelector('textarea');
            const fiberKey = Object.keys(textarea).find(k => k.startsWith('__reactFiber$'));

            if (!fiberKey) return 'No fiber found';

            let fiber = textarea[fiberKey];
            let foundStore = null;

            // Walk up the fiber tree looking for the component that uses useStore
            while (fiber && !foundStore) {
                // Check memoizedState chain (hooks)
                let hookState = fiber.memoizedState;
                let hookIndex = 0;
                while (hookState) {
                    // Zustand useStore returns [state, getState, setState]
                    // It's typically stored as a useState-like hook
                    if (hookState.queue && hookState.queue.lastRenderedState) {
                        const state = hookState.queue.lastRenderedState;
                        // Check if this looks like our Zustand store state
                        if (state && typeof state === 'object' && 'inputValue' in state && 'setInputValue' in state) {
                            foundStore = { hookIndex, hasSetInputValue: typeof state.setInputValue === 'function', inputValue: state.inputValue };
                            // Try to dispatch the setInputValue action
                            hookState.queue.dispatch({ inputValue: '帮我写一条小红书种草文案' });
                            // Actually, Zustand's setInputValue is (value) => set({ inputValue: value })
                            // So we need to call it differently
                            // The dispatch for useState would be: dispatch(newValue)
                            // But Zustand hooks use useSyncExternalStore or useSyncExternalStoreWithSelector
                            break;
                        }
                    }
                    hookState = hookState.next;
                    hookIndex++;
                }
                fiber = fiber.return;
            }

            return foundStore || 'Store not found in fiber tree';
        }
    """)
    print(f"Fiber search result: {result}")

    # Alternative: try to access Vite's module system
    result2 = page.evaluate("""
        () => {
            // Vite stores modules in a custom way
            // Try accessing via import()
            return 'trying dynamic import';
        }
    """)

    # Most reliable approach: expose the store to window before the app loads
    # But since the app is already loaded, let's try another approach:
    # Use the quick action buttons that already exist on the page
    # button[16] = "帮我生成一组小红书种草笔记" - this is close to what we want!

    # Let's click the quick action button instead
    quick_action = page.locator("button:has-text('小红书种草')")
    if quick_action.count() > 0:
        quick_action.click()
        print("Clicked quick action button: 小红书种草")
    else:
        print("Quick action button not found")

    page.wait_for_timeout(500)

    # Now check if the textarea has been filled by the quick action
    textarea_value = page.locator("textarea").input_value()
    print(f"Textarea value after quick action: '{textarea_value}'")

    # Check if send button is enabled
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

    browser.close()
