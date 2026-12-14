/** node scripts/verify-mobile.mjs [local URL]. Set CHROME_PATH if needed. */
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const { origin, hostname } = new URL(process.argv[2] || 'http://127.0.0.1:3038/');
assert(['localhost', '127.0.0.1'].includes(hostname), 'Run against a local server');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  protocolTimeout: 10000,
  args: ['--mute-audio'],
});

const phones = [
  [320, 480, 2], [320, 568, 2], [360, 640, 3], [375, 667, 2], [390, 844, 3],
  [480, 320, 2], [568, 260, 2], [568, 320, 2], [667, 375, 2], [844, 390, 3], [932, 430, 3],
];
const viewport = (width, height, deviceScaleFactor) => ({
  width, height, deviceScaleFactor, hasTouch: true, isMobile: true, isLandscape: width > height,
});

async function checkTargets(page, menu = false) {
  await page.waitForFunction(() => !document.querySelector('.plates button:active'));
  const failures = await page.evaluate(async open => {
    await document.fonts.ready;
    // Finish finite entrance effects so hit tests measure the settled positions.
    for (const animation of document.getAnimations()) {
      if (Number.isFinite(animation.effect.getComputedTiming().endTime)) animation.finish();
    }
    const problems = [];
    if (document.documentElement.scrollWidth > innerWidth || scrollX || scrollY) problems.push('unexpected overflow or scroll');
    if (document.querySelector('audio, .sea-toggle')) problems.push('sound control present');
    const targets = ['.od-header .od-brand'];
    if (innerWidth <= 600) targets.push('.od-menu');
    if (open || innerWidth > 600) {
      for (const href of ['/work', '/articles', '/about', '#contact']) targets.push('.od-links a[href="' + href + '"]');
    }
    if (!open) targets.push('.voyage .intro-actions a[href="/work"]', '.voyage .intro-actions a[href="/articles"]',
      '.descend', '.plates [aria-label="Previous illustration"]', '.plates [aria-label="Next illustration"]', '.plates .motion-toggle');
    for (const selector of targets) {
      const el = document.querySelector(selector);
      if (!el?.checkVisibility({ opacityProperty: true, visibilityProperty: true })) {
        problems.push(selector + ' missing or hidden');
        continue;
      }
      const { x, y, width, height, right, bottom } = el.getBoundingClientRect();
      if (width < 44 || height < 44 || x < 0 || y < 0 || right > innerWidth || bottom > innerHeight) {
        problems.push(selector + ' at ' + [x, y, width, height].map(Math.round).join(','));
      }
      if (!el.contains(document.elementFromPoint(x + width / 2, y + height / 2))) problems.push(selector + ' blocked');
    }
    return problems;
  }, menu);
  assert.deepEqual(failures, [], JSON.stringify(page.viewport()) + ' ' + failures.join(', '));
}

async function check(width, height, scale) {
  const page = await browser.newPage();
  const errors = [], images = [];
  page.setDefaultTimeout(4500);
  await page.setViewport(viewport(width, height, scale));
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', request => {
    const { pathname } = new URL(request.url());
    if (/\/(calling|pastures|city)(-\d+)?\.(avif|webp)$/.test(pathname)) images.push(pathname);
    if (request.resourceType() === 'media' || pathname.includes('ambience')) errors.push(pathname);
  });
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const active = scene => page.waitForFunction(name => {
    const image = document.querySelector('.plate.is-current img');
    return image?.naturalWidth && image.currentSrc.includes('/' + name);
  }, {}, scene);
  const mode = action => page.waitForSelector('.motion-toggle[aria-label="' + action + ' animation"]', { visible: true });
  const cdp = await page.createCDPSession();
  async function swipe(left) {
    for (let i = 0; i <= 6; i++) {
      const x = Math.round(width * (left ? .8 - i / 10 : .2 + i / 10));
      await cdp.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x, y: height - 104 }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  await page.goto(origin);
  await active('calling');
  await mode('Pause');
  await checkTargets(page);
  assert.equal(images.length, 1, width + ' initial scene requests: ' + images.join(', '));
  if (width <= 600) {
    await page.tap('.od-menu');
    await page.waitForSelector('.od-menu[aria-expanded="true"]');
    await checkTargets(page, true);
    await page.tap('.od-menu');
    await page.waitForSelector('.od-menu[aria-expanded="false"]');
  }
  await page.tap('[aria-label="Previous illustration"]');
  await active('city');
  await checkTargets(page); // Longest caption on the narrowest screens.
  await page.tap('[aria-label="Next illustration"]');
  await active('calling');
  await swipe(true);
  await active('pastures');
  await page.tap('.motion-toggle');
  await mode('Play');
  if (width === 320 || width === 390) {
    for (const [w, h] of [[height, width], [width, height]]) {
      await page.setViewport(viewport(w, h, scale));
      await page.waitForFunction((x, y) => innerWidth === x && innerHeight === y, {}, w, h);
      await active('pastures');
      await mode('Play');
      await checkTargets(page);
    }
  }
  await page.tap('.motion-toggle');
  await mode('Pause');
  await swipe(false);
  await active('calling');
  await checkTargets(page);
  assert.deepEqual(errors, []);
  console.log(width + '×' + height + ' @' + scale + 'x passed, initial image ' + images[0]);
  await cdp.detach();
  await page.close();
}

try {
  for (const phone of phones) await check(...phone);
} finally {
  await browser.close();
}
