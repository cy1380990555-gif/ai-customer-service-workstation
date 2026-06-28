import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.join(__dirname, 'screenshots');

// Ensure screenshots directory exists
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'zh-CN',
  });
  const page = await context.newPage();

  // Block external fonts to speed up
  await page.route('**/fonts.googleapis.com/**', route => route.abort());
  await page.route('**/fonts.gstatic.com/**', route => route.abort());

  // Step 1: Navigate and take initial screenshot
  console.log('1. Navigating to http://localhost:5173/ ...');
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });

  try {
    await page.waitForSelector('h2, button, .glass-panel, .glass-card', { timeout: 15000 });
    console.log('   -> App rendered');
  } catch {
    console.log('   -> Timeout waiting for app, proceeding anyway...');
  }
  await page.waitForTimeout(2000);

  console.log('   Taking initial screenshot...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'critique-1-initial.png'),
    fullPage: false,
  });
  console.log('   -> saved critique-1-initial.png');

  // Step 2: Click the first glass-card suggestion "推一下星耀X7的智能驾驶"
  console.log('2. Clicking suggestion "推一下星耀X7的智能驾驶"...');
  let clicked = false;

  // Strategy 1: glass-card class
  try {
    const card = page.locator('.glass-card').filter({ hasText: '推一下星耀X7的智能驾驶' }).first();
    if (await card.isVisible({ timeout: 5000 })) {
      await card.click({ timeout: 5000 });
      clicked = true;
      console.log('   -> clicked via .glass-card');
    }
  } catch {
    console.log('   -> Strategy 1 (.glass-card) failed');
  }

  // Strategy 2: glass-panel class
  if (!clicked) {
    try {
      const card = page.locator('.glass-panel').filter({ hasText: '推一下星耀X7的智能驾驶' }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via .glass-panel');
      }
    } catch {
      console.log('   -> Strategy 2 (.glass-panel) failed');
    }
  }

  // Strategy 3: getByText
  if (!clicked) {
    try {
      const card = page.getByText('推一下星耀X7的智能驾驶', { exact: false }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via getByText');
      }
    } catch {
      console.log('   -> Strategy 3 (getByText) failed');
    }
  }

  // Strategy 4: button with text
  if (!clicked) {
    try {
      const card = page.locator('button').filter({ hasText: '推一下' }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via button filter');
      }
    } catch {
      console.log('   -> Strategy 4 (button filter) failed');
    }
  }

  if (!clicked) {
    console.log('   -> All click strategies failed, proceeding anyway');
  }

  console.log('   Waiting 3s for response...');
  await page.waitForTimeout(3000);

  console.log('   Taking directions screenshot...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'critique-2-directions.png'),
    fullPage: false,
  });
  console.log('   -> saved critique-2-directions.png');

  // Step 3: Click "场景体验型"
  console.log('3. Clicking "场景体验型"...');
  let dirClicked = false;

  try {
    const dirCard = page.locator('.option-card, .glass-card, .glass-panel, [class*="card"], [class*="option"]').filter({ hasText: '场景体验型' }).first();
    if (await dirCard.isVisible({ timeout: 5000 })) {
      await dirCard.click({ timeout: 5000 });
      dirClicked = true;
      console.log('   -> clicked via card filter');
    }
  } catch {
    console.log('   -> Strategy 1 failed');
  }

  if (!dirClicked) {
    try {
      const dirCard = page.getByText('场景体验型', { exact: false }).first();
      if (await dirCard.isVisible({ timeout: 5000 })) {
        await dirCard.click({ timeout: 5000 });
        dirClicked = true;
        console.log('   -> clicked via getByText');
      }
    } catch {
      console.log('   -> Strategy 2 failed');
    }
  }

  if (!dirClicked) {
    console.log('   -> All click strategies failed for 场景体验型, proceeding anyway');
  }

  console.log('   Waiting 3s for outline...');
  await page.waitForTimeout(3000);

  console.log('   Taking outline screenshot...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'critique-3-outline.png'),
    fullPage: false,
  });
  console.log('   -> saved critique-3-outline.png');

  // Step 4: Type "确认" in textarea and press Enter
  console.log('4. Typing "确认" in textarea and pressing Enter...');
  try {
    const textarea = page.locator('textarea').first();
    if (await textarea.isVisible({ timeout: 5000 })) {
      await textarea.click();
      await textarea.fill('确认');
      await page.keyboard.press('Enter');
      console.log('   -> typed and submitted');
    } else {
      console.log('   -> textarea not visible, trying input...');
      const input = page.locator('input[type="text"], input:not([type])').first();
      await input.click();
      await input.fill('确认');
      await page.keyboard.press('Enter');
      console.log('   -> typed in input and submitted');
    }
  } catch (e) {
    console.log('   -> Failed to type:', e.message);
  }

  console.log('   Waiting 3s for preview...');
  await page.waitForTimeout(3000);

  console.log('   Taking preview screenshot...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'critique-4-preview.png'),
    fullPage: false,
  });
  console.log('   -> saved critique-4-preview.png');

  console.log('\nAll 4 screenshots captured!');
  await browser.close();
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
