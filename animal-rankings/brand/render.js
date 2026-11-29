// Renders profile_picture.png and youtube_banner.png from assets.html.
// Usage: node animal-rankings/brand/render.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2600, height: 2600 } });
  await page.goto('file://' + path.join(__dirname, 'assets.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#pfp').screenshot({ path: path.join(__dirname, 'profile_picture.png') });
  await page.locator('#banner').screenshot({ path: path.join(__dirname, 'youtube_banner.png') });
  await browser.close();
})();
