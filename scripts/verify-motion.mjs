/** node scripts/verify-motion.mjs [local URL]. Uses an isolated, headless Chrome profile. */
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const { origin, hostname } = new URL(process.argv[2] || 'http://localhost:3037');
assert(['localhost', '127.0.0.1'].includes(hostname), 'Run against a local server');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--mute-audio'],
});

async function journey(mobile, reduced) {
  const page = await browser.newPage();
  const errors = new Set();
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.add(`${page.url()} ${e.message}`));
  page.on('response', r => { if (r.status() >= 400) errors.add(`${r.status()} ${r.url()}`); });
  await page.setViewport(mobile ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
  await page.setRequestInterception(true);
  page.on('request', r => {
    const url = new URL(r.url());
    if (r.method() === 'GET' && (url.origin === origin || url.protocol === 'data:')) return r.continue();
    return r.abort();
  });

  // Sample incoming frames to catch content that paints, disappears and reappears.
  await page.evaluateOnNewDocument(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const audit = window.motionAudit = {};
    addEventListener('pagereveal', e => { audit.transition = !!e.viewTransition; });
    function observe() {
      let visible = false;
      audit.finished = false;
      audit.selector = null;
      function sample() {
        const heading = document.querySelector('main h1');
        if (audit.finished || !heading) return;
        const painted = heading.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        if (visible && !painted) audit.flash = true;
        visible = painted;
        if (reduce) {
          const motion = document.getAnimations().find(a => a.effect.getComputedTiming().duration > 50);
          if (motion) audit.motion = motion.animationName || motion.transitionProperty || 'Web Animation';
        }
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }
    addEventListener('DOMContentLoaded', observe);
    addEventListener('pageshow', e => { if (e.persisted) observe(); });
    addEventListener('hashchange', observe);
  });

  let transitions = 0;
  async function check(path, selector = 'main h1') {
    assert.equal(page.url(), origin + path);
    // Wait for stable positioning and opacity, including ancestor fades and overlays.
    await page.waitForFunction(sel => {
      const el = document.querySelector(sel);
      if (!el || document.activeViewTransition || document.fonts.status === 'loading') return false;
      const { x, y, width, height } = el.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      let opaque = true;
      for (let node = el; node; node = node.parentElement) {
        if (node.inert || Number(getComputedStyle(node).opacity) < .9) opaque = false;
      }
      const audit = window.motionAudit;
      if (!opaque || !el.contains(hit) || y !== audit.y || audit.selector !== sel) {
        audit.y = y;
        audit.selector = sel;
        audit.since = performance.now();
        return false;
      }
      return performance.now() - audit.since > 200;
    }, {}, selector).catch(() => assert.fail(`${path}: ${selector} did not become visible and interactive`));
    const audit = await page.evaluate(() => {
      window.motionAudit.finished = true;
      const result = { ...window.motionAudit };
      window.motionAudit.transition = false;
      return result;
    });
    if (audit.flash) errors.add(path + ' heading disappeared after painting');
    if (audit.motion) errors.add(path + ' unexpected reduced motion animation: ' + audit.motion);
    if (audit.transition) transitions++;
    assert.equal(await page.$eval('.od-menu', el => el.getAttribute('aria-expanded')), 'false');
  }
  const press = selector => mobile ? page.tap(selector) : page.click(selector);
  async function follow(selector, path) {
    if (mobile && selector.startsWith('.od-links')) {
      await press('.od-menu');
      // Test a fully opened menu. The experience check also tries an immediate tap.
      await page.waitForFunction(() => {
        const menu = document.querySelector('.od-header.is-open .od-links');
        return menu && !menu.getAnimations({ subtree: true }).some(a => a.playState === 'running');
      });
    }
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), press(selector)])
      .catch(e => assert.fail(`${page.url()} → ${path} via ${selector}: ${e.message}`));
    await check(path, path.endsWith('#contact') ? '.contact-email' : 'main h1');
  }

  await page.goto(origin);
  await check('/');
  await follow('.od-links [href="/work"]', '/work');
  await follow('.od-links [href="/articles"]', '/articles');
  const essay = '/articles/grounded-before-you-reach';
  await follow(`.essay-row[href="${essay}"]`, essay);
  await follow('.od-footer [href="/newsletter"]', '/newsletter');
  await follow('.od-header .od-brand', '/');
  await follow('.od-links [href$="#contact"]', '/#contact');
  await page.goBack();
  await check('/');
  await page.goBack();
  await check('/newsletter');
  await follow('.od-links [href$="#contact"]', '/#contact');
  await page.goBack();
  await check('/newsletter');
  assert.deepEqual([...errors], []);
  if (reduced) assert.equal(transitions, 0, 'Cross-document transitions should respect reduced motion');
  else if (await page.evaluate(() => 'onpagereveal' in window && 'ViewTransition' in window)) {
    assert(transitions > 0, 'No native transitions observed on a supported browser');
  }
  console.log(`${mobile ? 'Mobile' : 'Desktop'}, ${reduced ? 'reduced' : 'normal'} motion passed. ${transitions} checks with native view transitions.`);
  await page.close();
}

try {
  await journey(false, false);
  await journey(true, false);
  await journey(true, true);
} finally {
  await browser.close();
}
