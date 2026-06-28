from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("http://localhost:5173")
    page.wait_for_load_state("networkidle")
    page.screenshot(path="screenshot_v4_initial.png")
    
    # Click quick prompt
    page.locator("button", has_text="推一下星耀X7").first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="screenshot_v4_directions.png")
    
    # Click direction A
    page.locator("text=场景体验型").first.click()
    page.wait_for_timeout(5000)
    page.screenshot(path="screenshot_v4_outline.png")
    
    # Confirm outline
    page.click("textarea")
    page.keyboard.type("OK", delay=50)
    page.keyboard.press("Enter")
    page.wait_for_timeout(6000)
    page.screenshot(path="screenshot_v4_preview.png")
    
    # Confirm distribution
    page.click("textarea")
    page.keyboard.type("确认发布", delay=50)
    page.keyboard.press("Enter")
    page.wait_for_timeout(3000)
    page.screenshot(path="screenshot_v4_distribute.png")
    
    browser.close()
    print("All v4 screenshots saved")
