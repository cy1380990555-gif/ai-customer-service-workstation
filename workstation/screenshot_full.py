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

    # Step 3: Interact with chat - use fill + dispatch events to trigger React
    textarea = page.locator("textarea")
    textarea.click()
    page.wait_for_timeout(300)

    # Method: fill the textarea and dispatch input/change events
    # Also set the zustand store value directly
    page.evaluate("""
        () => {
            // Find the zustand store from React fiber
            const textarea = document.querySelector('textarea');
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
            nativeInputValueSetter.call(textarea, '帮我写一条小红书种草文案');

            // Dispatch React-compatible events
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
            textarea.dispatchEvent(new Event('change', { bubbles: true }));
        }
    """)
    page.wait_for_timeout(500)

    # Check if send button is now enabled
    is_enabled = page.locator("button[type='submit']").is_enabled()
    print(f"Send button enabled after JS fill: {is_enabled}")

    # If still not enabled, try typing character by character with keyboard
    if not is_enabled:
        # Clear and type using keyboard
        textarea.click()
        page.keyboard.press("Control+a")
        page.keyboard.type("帮我写一条小红书种草文案", delay=30)
        page.wait_for_timeout(500)
        is_enabled = page.locator("button[type='submit']").is_enabled()
        print(f"Send button enabled after keyboard type: {is_enabled}")

    # If still not enabled, try force clicking
    if not is_enabled:
        print("Trying force click on send button...")
        page.locator("button[type='submit']").click(force=True)
    else:
        page.locator("button[type='submit']").click()
    print("Clicked send button")

    # Step 4: Wait for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    # Analyze Ant Design indicators
    print("\n--- Ant Design Style Analysis ---")

    # Check CSS custom properties
    all_css_vars = page.evaluate("""
        () => {
            const root = document.documentElement;
            const cs = window.getComputedStyle(root);
            const vars = {};
            for (let i = 0; i < cs.length; i++) {
                const name = cs[i];
                if (name.startsWith('--')) {
                    vars[name] = cs.getPropertyValue(name).trim();
                }
            }
            return vars;
        }
    """)
    print(f"\nAll CSS custom properties:")
    for k, v in sorted(all_css_vars.items()):
        print(f"  {k}: {v}")

    # Check computed styles on key elements
    style_analysis = page.evaluate("""
        () => {
            const results = {};

            // Check primary button styles
            const primaryBtn = document.querySelector('button.bg-primary');
            if (primaryBtn) {
                const cs = window.getComputedStyle(primaryBtn);
                results.primaryButton = {
                    backgroundColor: cs.backgroundColor,
                    color: cs.color,
                    borderRadius: cs.borderRadius
                };
            }

            // Check sidebar
            const sidebar = document.querySelector('aside');
            if (sidebar) {
                const cs = window.getComputedStyle(sidebar);
                results.sidebar = {
                    backgroundColor: cs.backgroundColor,
                    borderRightColor: cs.borderRightColor,
                    width: cs.width
                };
            }

            // Check textarea
            const textarea = document.querySelector('textarea');
            if (textarea) {
                const cs = window.getComputedStyle(textarea);
                results.textarea = {
                    backgroundColor: cs.backgroundColor,
                    borderRadius: cs.borderRadius,
                    border: cs.border,
                    fontFamily: cs.fontFamily
                };
            }

            // Body styles
            const body = document.body;
            const bodyCs = window.getComputedStyle(body);
            results.body = {
                backgroundColor: bodyCs.backgroundColor,
                fontFamily: bodyCs.fontFamily,
                color: bodyCs.color
            };

            // Check for Ant Design blue (#1677FF = rgb(22, 119, 255))
            const allElements = document.querySelectorAll('*');
            let antBlueCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                if (cs.backgroundColor === 'rgb(22, 119, 255)' || cs.color === 'rgb(22, 119, 255)') {
                    antBlueCount++;
                }
            }
            results.antBlueElements = antBlueCount;

            // Check for border-radius 6-8px
            let antRadiusCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                const br = parseFloat(cs.borderRadius);
                if (br >= 6 && br <= 8) {
                    antRadiusCount++;
                }
            }
            results.antRadiusElements = antRadiusCount;

            // Check for #F0F0F0 border (rgb(240, 240, 240))
            let antBorderCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                const borderColors = [cs.borderColor, cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor];
                if (borderColors.some(c => c === 'rgb(240, 240, 240)')) {
                    antBorderCount++;
                }
            }
            results.antBorderElements = antBorderCount;

            // Check for ant- class prefix
            const antClassCount = document.querySelectorAll('[class*="ant-"]').length;
            results.antClassElements = antClassCount;

            // Check for arco- class prefix (Arco Design)
            const arcoClassCount = document.querySelectorAll('[class*="arco-"]').length;
            results.arcoClassElements = arcoClassCount;

            return results;
        }
    """)
    print(f"\nStyle analysis: {style_analysis}")

    browser.close()
