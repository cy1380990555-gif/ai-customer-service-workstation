from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("http://localhost:5173")
    page.wait_for_load_state("networkidle")
    page.screenshot(path="screenshot_v2_initial.png")
    
    # Click quick prompt button
    page.locator("button", has_text="推一下星耀X7").first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="screenshot_v2_directions.png")
    
    # Click direction card A
    cards = page.locator("[class*='cursor-pointer']")
    cards.first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="screenshot_v2_outline.png")
    
    # Type using keyboard to ensure React state updates
    page.click("textarea")
    page.keyboard.type("OK，开始生成", delay=50)
    page.wait_for_timeout(500)
    page.keyboard.press("Enter")
    page.wait_for_timeout(6000)
    page.screenshot(path="screenshot_v2_preview.png")
    
    # Confirm distribution
    page.click("textarea")
    page.keyboard.type("确认发布", delay=50)
    page.wait_for_timeout(500)
    page.keyboard.press("Enter")
    page.wait_for_timeout(3000)
    page.screenshot(path="screenshot_v2_distribute.png")
    
    browser.close()
    print("All v2 screenshots saved")
