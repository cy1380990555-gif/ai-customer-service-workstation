import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.join(__dirname, 'screenshots');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'zh-CN',
  });
  const page = await context.newPage();

  // Block Google Fonts to speed up loading
  await page.route('**/fonts.googleapis.com/**', route => route.abort());
  await page.route('**/fonts.gstatic.com/**', route => route.abort());

  console.log('1. Navigating to http://localhost:5173/ ...');
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });

  // Wait for React to render - look for the hero heading or suggestion cards
  console.log('   Waiting for React app to render...');
  try {
    await page.waitForSelector('h2, button.glass-panel, .glass-panel', { timeout: 15000 });
    console.log('   -> App rendered');
  } catch (e) {
    console.log('   -> Timeout waiting for app, proceeding anyway...');
  }
  await page.waitForTimeout(2000);

  // Screenshot 1: Initial landing page with hero and suggestion cards
  console.log('2. Taking screenshot of initial landing page...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'initial.png'),
    fullPage: false,
  });
  console.log('   -> saved screenshots/initial.png');

  // Debug: check what's visible
  const allButtons = await page.locator('button').count();
  console.log('   Button count:', allButtons);
  const h2Text = await page.locator('h2').first().textContent().catch(() => 'not found');
  console.log('   H2 text:', h2Text);

  // Click on the first suggestion card "推一下星耀X7的智能驾驶"
  console.log('3. Clicking suggestion card "推一下星耀X7的智能驾驶"...');
  let clicked = false;

  // Strategy 1: The hero grid has buttons with class "glass-panel"
  try {
    const card = page.locator('button.glass-panel').first();
    if (await card.isVisible({ timeout: 5000 })) {
      await card.click({ timeout: 5000 });
      clicked = true;
      console.log('   -> clicked via button.glass-panel');
    }
  } catch (e) {
    console.log('   -> Strategy 1 failed');
  }

  // Strategy 2: getByText for the exact card text
  if (!clicked) {
    try {
      const card = page.getByText('推一下星耀X7的智能驾驶', { exact: false }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via getByText');
      }
    } catch (e) {
      console.log('   -> Strategy 2 failed');
    }
  }

  // Strategy 3: right panel quick commands
  if (!clicked) {
    try {
      const card = page.locator('aside button').filter({ hasText: '推一下' }).first();
      if (await card.isVisible({ timeout: 5000 })) {
        await card.click({ timeout: 5000 });
        clicked = true;
        console.log('   -> clicked via aside button filter');
      }
    } catch (e) {
      console.log('   -> Strategy 3 failed');
    }
  }

  // Strategy 4: Use keyboard - type the text in the input and press Enter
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
    } catch (e) {
      console.log('   -> Strategy 4 failed');
    }
  }

  if (!clicked) {
    console.log('   -> All strategies failed, taking screenshot anyway');
  }

  // Wait for agent response to load (direction selection page)
  console.log('4. Waiting 3 seconds for agent response...');
  await page.waitForTimeout(3000);

  // Screenshot 2: Direction selection page
  console.log('5. Taking screenshot of direction selection page...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'directions.png'),
    fullPage: false,
  });
  console.log('   -> saved screenshots/directions.png');

  // Click on the direction card with "场景体验型" text
  console.log('6. Clicking direction card "场景体验型"...');

  let dirClicked = false;

  // Strategy 1: option-card class
  try {
    const dirCard = page.locator('.option-card').filter({ hasText: '场景体验型' }).first();
    if (await dirCard.isVisible({ timeout: 5000 })) {
      await dirCard.click({ timeout: 5000 });
      dirClicked = true;
      console.log('   -> clicked via .option-card filter');
    }
  } catch (e) {
    console.log('   -> Dir Strategy 1 failed');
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
    } catch (e) {
      console.log('   -> Dir Strategy 2 failed');
    }
  }

  // Wait for outline page to load
  console.log('7. Waiting 3 seconds for outline to load...');
  await page.waitForTimeout(3000);

  // Screenshot 3: Outline page
  console.log('8. Taking screenshot of outline page...');
  await page.screenshot({
    path: path.join(screenshotsDir, 'outline.png'),
    fullPage: false,
  });
  console.log('   -> saved screenshots/outline.png');

  console.log('\nAll screenshots captured!');
  await browser.close();
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
