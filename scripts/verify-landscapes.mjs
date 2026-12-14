/** node scripts/verify-landscapes.mjs [local URL] with Chrome or CHROME_PATH. */
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const { origin, hostname } = new URL(process.argv[2] || 'http://127.0.0.1:3038/');
assert(['localhost', '127.0.0.1'].includes(hostname), 'Run against a local server');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  protocolTimeout: 15000,
  args: ['--mute-audio'],
});

// Rectangles in the original 1672 × 941 illustration. Exclude navigation and captions.
const sea = {
  sail: [1110, 325, 1335, 505],
  waves: [40, 770, 1210, 850],
  sky: [815, 110, 1665, 227],
};
const grove = { canopy: [1060, 104, 1660, 245] };
const city = { sky: [845, 138, 1505, 312], river: [470, 842, 1125, 908] };

async function check(mobile, reduced = false) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  await page.setViewport(mobile ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);

  // Paint counters let us verify the drawing loop stops even where no pixels are visible.
  await page.evaluateOnNewDocument(() => {
    window.landscapePaints = 0;
    for (const proto of [CanvasRenderingContext2D.prototype, WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      for (const name of ['drawImage', 'putImageData', 'clearRect', 'drawArrays', 'drawElements']) {
        const paint = proto[name];
        if (!paint) continue;
        proto[name] = function (...args) {
          if (this.canvas.closest?.('.voyage-art')) window.landscapePaints++;
          return paint.apply(this, args);
        };
      }
    }
  });
  await page.goto(origin);
  const press = selector => mobile ? page.tap(selector) : page.click(selector);
  const paints = () => page.evaluate(() => window.landscapePaints);
  async function idle(reason) {
    await wait(250);
    const start = await paints();
    await wait(480);
    assert.equal(await paints(), start, 'Canvas continued rendering while ' + reason);
  }

  // Compare actual composited pixels, accounting for CSS crops and mobile placement.
  const frame = async () => sharp(await page.screenshot()).greyscale().raw().toBuffer({ resolveWithObject: true });
  async function sample(scene, areas, still = false) {
    const image = await page.waitForSelector('.plate.is-current img[src$="' + scene + '.webp"]');
    await image.evaluate(img => Promise.all([document.fonts.ready, img.decode()]));
    await page.waitForFunction(() => !document.querySelector('.voyage').getAnimations({ subtree: true })
      .some(a => a.playState === 'running' && Number.isFinite(a.effect.getComputedTiming().endTime)));
    await wait(180);
    const [plate, heading, bio] = await page.evaluate(() =>
      ['.plate.is-current img', '#hero-name', '.intro-bio'].map(s => document.querySelector(s).getBoundingClientRect().toJSON()));
    const { data: a, info: { width, height } } = await frame();
    await wait(670);
    const { data: b } = await frame();
    function changed(x1, y1, x2, y2) {
      let count = 0;
      for (let y = Math.max(0, Math.ceil(y1)); y < Math.min(height, y2); y++) {
        for (let x = Math.max(0, Math.ceil(x1)); x < Math.min(width, x2); x++) {
          const i = y * width + x;
          if (Math.abs(a[i] - b[i]) > 10) count++;
        }
      }
      return count;
    }
    if (!still && scene === 'calling') {
      // The sky behind the second bird should never include a copy of the sun.
      // Source crops must stay aligned even when srcset changes the intrinsic size.
      const fraction = await page.$eval('.is-current canvas.details', canvas => {
        const scale = canvas.width / 1672;
        const patch = canvas.getContext('2d').getImageData(1492*scale, 332*scale, 60*scale, 52*scale);
        let gold = 0;
        for (let i = 0; i < patch.data.length; i += 4) {
          if (patch.data[i] - patch.data[i+2] > 72 && patch.data[i+3] > 220) gold++;
        }
        return gold / (patch.width * patch.height);
      });
      assert(fraction < .03, 'Incorrect patch behind the flying bird');
    }
    const counts = {};
    for (const [name, [l, t, r, bottom]] of Object.entries(areas)) {
      counts[name] = changed(plate.x + l * plate.width / 1672, plate.y + t * plate.height / 941,
                             plate.x + r * plate.width / 1672, plate.y + bottom * plate.height / 941);
    }
    console.log(width, scene, still ? 'still' : 'moving', counts);
    for (const box of [heading, bio]) assert.equal(changed(box.left, box.top, box.right, box.bottom), 0, 'Motion behind type');
    if (still) assert.equal(changed(0, 0, width, height), 0, 'Motion when disabled');
    else for (const [area, count] of Object.entries(counts)) {
      assert(count >= (mobile ? 6 : 24), scene + ' ' + area + ' appears stationary');
    }
  }

  if (reduced) {
    await page.waitForSelector('.motion-toggle', { hidden: true });
    await sample('calling', sea, true);
    await press('[aria-label="Next illustration"]');
    await sample('pastures', grove, true);
    await idle('reduced motion is enabled');
  } else {
    await page.waitForSelector('.motion-toggle[aria-label="Pause animation"]', { visible: true });
    await sample('calling', sea);
    assert(await paints() > 0, 'Expected a visible canvas paint');
    await press('.motion-toggle');
    await page.waitForSelector('.motion-toggle[aria-label="Play animation"]');
    await sample('calling', sea, true);
    await idle('manually paused');
    await press('.motion-toggle');
    await page.waitForSelector('.motion-toggle[aria-label="Pause animation"]');
    if (!mobile) {
      await page.evaluate(() => scrollTo({ top: innerHeight + 200, behavior: 'instant' }));
      await idle('offscreen');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      const start = await paints();
      await page.waitForFunction(n => window.landscapePaints > n, {}, start);
      const other = await browser.newPage();
      await other.bringToFront();
      assert(await page.evaluate(() => document.hidden));
      await idle('in a background tab');
      await other.close();
      await page.bringToFront();
    }
    await sample('calling', sea);
    await press('[aria-label="Next illustration"]');
    await sample('pastures', grove);
    await press('[aria-label="Next illustration"]');
    await sample('city', city);
  }
  assert.deepEqual(errors, []);
  await page.close();
}
try {
  await check(false);
  await check(true);
  await check(true, true);
} finally {
  await browser.close();
}
