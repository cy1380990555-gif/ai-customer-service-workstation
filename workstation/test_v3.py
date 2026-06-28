from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("http://localhost:5173")
    page.wait_for_load_state("networkidle")
    page.screenshot(path="screenshot_v3_initial.png")
    
    # Click quick prompt
    page.locator("button", has_text="推一下星耀X7").first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="screenshot_v3_directions.png")
    
    # Click direction A card by finding the one with "推荐" badge
    page.locator("text=场景体验型").first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="screenshot_v3_outline.png")
    
    # Type and send
    page.click("textarea")
    page.keyboard.type("OK", delay=50)
    page.keyboard.press("Enter")
    page.wait_for_timeout(6000)
    page.screenshot(path="screenshot_v3_preview.png")
    
    # Confirm distribution
    page.click("textarea")
    page.keyboard.type("确认发布", delay=50)
    page.keyboard.press("Enter")
    page.wait_for_timeout(3000)
    page.screenshot(path="screenshot_v3_distribute.png")
    
    browser.close()
    print("All v3 screenshots saved")
