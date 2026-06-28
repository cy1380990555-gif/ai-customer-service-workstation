from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    # Step 1-3: Navigate and wait for page to load
    page.goto('http://localhost:5175/')
    page.wait_for_timeout(2000)

    # Step 4: Take full-page screenshot
    page.screenshot(path=r'd:\工作\tare\AI消服\workstation\screenshot-spacing-v2.png', full_page=True)
    print("Screenshot 1 saved: screenshot-spacing-v2.png")

    # Step 5: Interact with chat
    # Click on the textarea and fill text (using fill for React state updates)
    textarea = page.locator('textarea')
    textarea.click()
    textarea.fill("帮我写一条小红书种草文案")
    page.wait_for_timeout(500)  # Wait for React state to update

    # Now click the send button - it should be enabled after text input
    send_button = page.locator('button[type="submit"]')
    send_button.click()
    print("Clicked send button")

    # Step 5: Wait for AI response
    page.wait_for_timeout(4000)

    # Step 6: Take another screenshot
    page.screenshot(path=r'd:\工作\tare\AI消服\workstation\screenshot-spacing-v2-chat.png', full_page=True)
    print("Screenshot 2 saved: screenshot-spacing-v2-chat.png")

    browser.close()
    print("Done!")
