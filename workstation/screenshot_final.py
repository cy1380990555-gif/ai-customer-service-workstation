import os
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = r"d:\工作\tare\AI消服\workstation"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Step 1: Navigate to the page
    page.goto("http://localhost:5175/", wait_until="networkidle")
    page.wait_for_timeout(2000)

    # Step 2: Full-page screenshot (initial state)
    screenshot_path_1 = os.path.join(SCREENSHOT_DIR, "screenshot-antd.png")
    page.screenshot(path=screenshot_path_1, full_page=True)
    print(f"Screenshot 1 saved to: {screenshot_path_1}")

    # Step 3: Click the textarea, type message, click send
    textarea = page.locator("textarea")
    textarea.click()
    page.wait_for_timeout(300)

    # Use dynamic import to access Zustand store and set inputValue
    # This is the most reliable way to interact with React controlled components using Zustand
    page.evaluate("""
        async () => {
            const mod = await import('/src/store/useStore.ts');
            mod.useStore.setState({ inputValue: '帮我写一条小红书种草文案' });
        }
    """)
    page.wait_for_timeout(500)

    # Click the send button
    page.locator("button[type='submit']").click()
    print("Message sent: 帮我写一条小红书种草文案")

    # Step 4: Wait 3 seconds for AI response
    page.wait_for_timeout(3000)

    # Step 5: Take another screenshot with chat
    screenshot_path_2 = os.path.join(SCREENSHOT_DIR, "screenshot-antd-chat.png")
    page.screenshot(path=screenshot_path_2, full_page=True)
    print(f"Screenshot 2 saved to: {screenshot_path_2}")

    # === Ant Design Style Analysis ===
    print("\n" + "="*60)
    print("Ant Design Style Analysis")
    print("="*60)

    # CSS custom properties analysis
    css_vars = page.evaluate("""
        () => {
            const root = document.documentElement;
            const cs = window.getComputedStyle(root);
            const vars = {};
            for (let i = 0; i < cs.length; i++) {
                const name = cs[i];
                if (name.startsWith('--color-') || name.startsWith('--radius-')) {
                    vars[name] = cs.getPropertyValue(name).trim();
                }
            }
            return vars;
        }
    """)

    print("\n--- Key Color Variables ---")
    for k, v in sorted(css_vars.items()):
        if 'color' in k:
            print(f"  {k}: {v}")

    print("\n--- Key Radius Variables ---")
    for k, v in sorted(css_vars.items()):
        if 'radius' in k:
            print(f"  {k}: {v}")

    # Computed styles analysis
    style_analysis = page.evaluate("""
        () => {
            const results = {};

            // Primary button
            const primaryBtn = document.querySelector('button.bg-primary');
            if (primaryBtn) {
                const cs = window.getComputedStyle(primaryBtn);
                results.primaryButton = {
                    backgroundColor: cs.backgroundColor,
                    color: cs.color,
                    borderRadius: cs.borderRadius
                };
            }

            // Sidebar
            const sidebar = document.querySelector('aside');
            if (sidebar) {
                const cs = window.getComputedStyle(sidebar);
                results.sidebar = {
                    backgroundColor: cs.backgroundColor,
                    borderRightColor: cs.borderRightColor,
                    width: cs.width
                };
            }

            // Body
            const bodyCs = window.getComputedStyle(document.body);
            results.body = {
                backgroundColor: bodyCs.backgroundColor,
                fontFamily: bodyCs.fontFamily,
                color: bodyCs.color
            };

            // Ant Design blue (#1677FF = rgb(22, 119, 255))
            const allElements = document.querySelectorAll('*');
            let antBlueCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                if (cs.backgroundColor === 'rgb(22, 119, 255)' || cs.color === 'rgb(22, 119, 255)') {
                    antBlueCount++;
                }
            }
            results.antBlueElements = antBlueCount;

            // Border-radius 6-8px (Ant Design typical)
            let antRadiusCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                const br = parseFloat(cs.borderRadius);
                if (br >= 6 && br <= 8) {
                    antRadiusCount++;
                }
            }
            results.antRadiusElements = antRadiusCount;

            // #F0F0F0 border (Ant Design typical)
            let antBorderCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                const borderColors = [cs.borderColor, cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor];
                if (borderColors.some(c => c === 'rgb(240, 240, 240)')) {
                    antBorderCount++;
                }
            }
            results.antBorderElements = antBorderCount;

            // Ant Design class prefix
            results.antClassElements = document.querySelectorAll('[class*="ant-"]').length;

            // Arco Design class prefix
            results.arcoClassElements = document.querySelectorAll('[class*="arco-"]').length;

            // Text color pattern (Ant Design uses rgba(0,0,0,0.88) for primary text)
            let antTextColorCount = 0;
            for (const el of allElements) {
                const cs = window.getComputedStyle(el);
                if (cs.color === 'rgba(0, 0, 0, 0.88)') {
                    antTextColorCount++;
                }
            }
            results.antTextColorElements = antTextColorCount;

            return results;
        }
    """)

    print("\n--- Computed Style Analysis ---")
    for k, v in style_analysis.items():
        print(f"  {k}: {v}")

    # Summary
    print("\n--- Ant Design Compatibility Summary ---")
    primary_is_ant_blue = style_analysis.get('antBlueElements', 0) > 0
    border_is_ant_gray = style_analysis.get('antBorderElements', 0) > 0
    text_is_ant_color = style_analysis.get('antTextColorElements', 0) > 0
    has_ant_classes = style_analysis.get('antClassElements', 0) > 0

    print(f"  Primary color #1677FF (Ant blue): {'YES' if primary_is_ant_blue else 'NO'} ({style_analysis.get('antBlueElements', 0)} elements)")
    print(f"  Border color #F0F0F0 (Ant gray): {'YES' if border_is_ant_gray else 'NO'} ({style_analysis.get('antBorderElements', 0)} elements)")
    print(f"  Text color rgba(0,0,0,0.88) (Ant): {'YES' if text_is_ant_color else 'NO'} ({style_analysis.get('antTextColorElements', 0)} elements)")
    print(f"  Ant Design class prefix (ant-): {'YES' if has_ant_classes else 'NO'} ({style_analysis.get('antClassElements', 0)} elements)")
    print(f"  Arco Design class prefix (arco-): {'YES' if style_analysis.get('arcoClassElements', 0) > 0 else 'NO'} ({style_analysis.get('arcoClassElements', 0)} elements)")

    # Check CSS variables for Ant Design values
    print(f"\n  CSS --color-primary: {css_vars.get('--color-primary', 'N/A')}")
    print(f"  CSS --color-border: {css_vars.get('--color-border', 'N/A')}")
    print(f"  CSS --color-text-primary: {css_vars.get('--color-text-primary', 'N/A')}")
    print(f"  CSS --radius-lg: {css_vars.get('--radius-lg', 'N/A')}")

    browser.close()
