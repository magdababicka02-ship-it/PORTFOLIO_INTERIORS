const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const base = process.env.AOM_BASE_URL || 'http://127.0.0.1:4173/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const url = new URL('natura-w-reliefie.html', base);
    for (const [width, lang] of [[1440, 'pl'], [900, 'en'], [390, 'es']]) {
      await page.setViewportSize({ width, height: 900 });
      url.searchParams.set('lang', lang);
      await page.goto(url.href);
      const film = page.locator('.nature-film video');
      await page.waitForFunction(() => {
        const video = document.querySelector('.nature-film video');
        return video.muted && video.loop && video.autoplay && !video.paused && video.currentTime > .2;
      });
      const metadata = await film.evaluate(video => ({
        width: video.videoWidth, height: video.videoHeight, src: video.currentSrc
      }));
      assert.equal(metadata.width / metadata.height, 1);
      assert.ok(metadata.src.endsWith('/assets/videos/nature-relief/natural-compositions.mp4'));
      if (lang === 'pl') {
        await page.waitForFunction(() => document.querySelector('.nature-film video').currentTime > 4.5);
        await page.waitForFunction(() => document.querySelector('.nature-film video').currentTime < .8);
      }
      await page.locator('.nature-film-control').click();
      assert.ok(await film.evaluate(video => video.paused));
      const images = page.locator('.nature-gallery img');
      assert.equal(await images.count(), 4);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
      }
      await page.locator('.nature-gallery button').first().click();
      await page.locator('#media-dialog[open] img').waitFor();
      await page.keyboard.press('Escape');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      console.log(lang, width, 'film and gallery passed');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    assert.ok(await page.locator('.nature-film video').evaluate(video => video.paused && !video.autoplay));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
