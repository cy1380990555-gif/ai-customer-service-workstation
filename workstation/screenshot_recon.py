import os
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = r"d:\工作\tare\AI消服\workstation"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Navigate
    page.goto("http://localhost:5175/")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(2000)

    # Check page content
    content = page.content()
    print(f"Page content length: {len(content)}")
    print(f"Page title: {page.title()}")
    print(f"Page URL: {page.url}")

    # Check for iframes
    iframes = page.frames
    print(f"\nFrames found: {len(iframes)}")
    for i, frame in enumerate(iframes):
        print(f"  Frame[{i}]: url={frame.url}, name={frame.name}")

    # Print first 3000 chars of body
    body_text = page.evaluate("document.body ? document.body.innerHTML.substring(0, 5000) : 'NO BODY'")
    print(f"\n--- Body HTML (first 5000 chars) ---")
    print(body_text)

    # Check for shadow roots
    shadow_roots = page.evaluate("""
        () => {
            const all = document.querySelectorAll('*');
            const results = [];
            for (const el of all) {
                if (el.shadowRoot) {
                    results.push({
                        tag: el.tagName,
                        id: el.id,
                        class: el.className
                    });
                }
            }
            return results;
        }
    """)
    print(f"\nShadow roots found: {len(shadow_roots)}")
    for sr in shadow_roots:
        print(f"  {sr}")

    # Check for Ant Design class elements (valid selector)
    ant_count = page.evaluate("""
        () => {
            const all = document.querySelectorAll('[class*="ant-"]');
            return all.length;
        }
    """)
    print(f"\nElements with 'ant-' in class: {ant_count}")

    # Get all element tags
    all_tags = page.evaluate("""
        () => {
            const all = document.querySelectorAll('*');
            const tags = {};
            for (const el of all) {
                tags[el.tagName] = (tags[el.tagName] || 0) + 1;
            }
            return tags;
        }
    """)
    print(f"\nAll element tags: {all_tags}")

    browser.close()
