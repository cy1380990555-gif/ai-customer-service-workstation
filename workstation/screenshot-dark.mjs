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

  // Block external fonts to speed up loading
  await page.route('**/fonts.googleapis.com/**', route => route.abort());
  await page.route('**/fonts.gstatic.com/**', route => route.abort());

  // Step 1: Navigate and take initial screenshot
  console.log('1. Navigating to http://localhost:5173/ ...');
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });

  console.log('   Waiting for React app to render...');
  try {
    await page.waitForSelector('h2, button.glass-panel, .glass-panel', { timeout: 15000 });
    console.log('   -> App rendered');
  } catch {
    console.log('   -> Timeout waiting for app, proceeding anyway...');
  }
  await page.waitForTimeout(2000);

  console.log('   Taking screenshot of initial landing page (dark theme)...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'dark-initial.png'),
    fullPage: false,
  });
  console.log('   -> saved screenshots/dark-initial.png');

  // Step 2: Click the first suggestion card "推一下星耀X7的智能驾驶"
  console.log('2. Clicking suggestion card "推一下星耀X7的智能驾驶"...');
  let clicked = false;

  // Strategy 1: glass-panel button
  try {
    const card = page.locator('button.glass-panel').first();
    if (await card.isVisible({ timeout: 5000 })) {
      await card.click({ timeout: 5000 });
      clicked = true;
      console.log('   -> clicked via button.glass-panel');
    }
  } catch {
    console.log('   -> Strategy 1 (glass-panel) failed');
  }

  // Strategy 2: getByText
  if (!clicked) {
    try {
      const card = page.getByText('推一下星耀X7的智能驾驶', { exact: false }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via getByText');
      }
    } catch {
      console.log('   -> Strategy 2 (getByText) failed');
    }
  }

  // Strategy 3: aside button filter
  if (!clicked) {
    try {
      const card = page.locator('aside button').filter({ hasText: '推一下' }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via aside button filter');
      }
    } catch {
      console.log('   -> Strategy 3 (aside button) failed');
    }
  }

  // Strategy 4: Type in textarea and press Enter
  if (!clicked) {
    try {
      console.log('   -> Trying keyboard input approach...');
      const textarea = page.locator('textarea').first();
      if (await textarea.isVisible({ timeout: 5000 })) {
        await textarea.click();
        await textarea.fill('推一下星耀X7的智能驾驶');
        await page.keyboard.press('Enter');
        clicked = true;
        console.log('   -> typed in textarea and pressed Enter');
      }
    } catch {
      console.log('   -> Strategy 4 (textarea) failed');
    }
  }

  if (!clicked) {
    console.log('   -> WARNING: All click strategies failed');
  }

  // Step 3: Wait 3 seconds for agent response
  console.log('3. Waiting 3 seconds for agent response...');
  await page.waitForTimeout(3000);

  // Step 4: Screenshot direction selection page
  console.log('4. Taking screenshot of direction selection page...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'dark-directions.png'),
    fullPage: false,
  });
  console.log('   -> saved screenshots/dark-directions.png');

  // Step 5: Click direction card "场景体验型"
  console.log('5. Clicking direction card "场景体验型"...');
  let dirClicked = false;

  // Strategy 1: option-card class
  try {
    const dirCard = page.locator('.option-card').filter({ hasText: '场景体验型' }).first();
    if (await dirCard.isVisible({ timeout: 5000 })) {
      await dirCard.click({ timeout: 5000 });
      dirClicked = true;
      console.log('   -> clicked via .option-card filter');
    }
  } catch {
    console.log('   -> Dir Strategy 1 (option-card) failed');
  }

  // Strategy 2: getByText
  if (!dirClicked) {
    try {
      const dirCard = page.getByText('场景体验型').first();
      if (await dirCard.isVisible({ timeout: 5000 })) {
        await dirCard.click({ timeout: 5000 });
        dirClicked = true;
        console.log('   -> clicked via getByText');
      }
    } catch {
      console.log('   -> Dir Strategy 2 (getByText) failed');
    }
  }

  // Strategy 3: any clickable element containing the text
  if (!dirClicked) {
    try {
      const dirCard = page.locator('[class*="card"], [class*="option"], [class*="direction"]').filter({ hasText: '场景体验型' }).first();
      if (await dirCard.isVisible({ timeout: 5000 })) {
        await dirCard.click({ timeout: 5000 });
        dirClicked = true;
        console.log('   -> clicked via generic card selector');
      }
    } catch {
      console.log('   -> Dir Strategy 3 (generic card) failed');
    }
  }

  if (!dirClicked) {
    console.log('   -> WARNING: All direction click strategies failed');
  }

  // Step 6: Wait 3 seconds
  console.log('6. Waiting 3 seconds for outline to load...');
  await page.waitForTimeout(3000);

  // Step 7: Screenshot outline page
  console.log('7. Taking screenshot of outline page...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'dark-outline.png'),
    fullPage: false,
  });
  console.log('   -> saved screenshots/dark-outline.png');

  console.log('\nAll dark theme screenshots captured!');
  await browser.close();
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
