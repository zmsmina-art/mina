/** Run in a local build. Set CHROME_PATH if needed. All form requests are intercepted. */
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";

const url = new URL(process.argv[2] || "http://127.0.0.1:3038");
assert.ok(["localhost", "127.0.0.1"].includes(url.hostname), "Run against a local server");
const browser = await puppeteer.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args:["--mute-audio"],
});
const notes = new Set();
const report = note => notes.add(note);
const setup = async () => {
  const page = await browser.newPage();
  page.setDefaultTimeout(6500);
  page.on("pageerror", e => report(page.url()+" "+e.message));
  page.on("response", r => { if (r.status() >= 400) report(r.url()+" "+r.status()) });
  await page.setRequestInterception(true);
  page.on("request", r => {
    const request = new URL(r.url());
    if (request.origin === url.origin && request.pathname === "/api/newsletter/subscribe") {
      return r.respond({status:200, contentType:"application/json",body:'{"success":true}'});
    }
    if (r.method() === "GET" && (request.origin === url.origin || request.protocol === "data:")) return r.continue();
    report("Unexpected request to "+r.url());
    return r.abort();
  });
  return page;
};
try {
  const page = await setup();
  await page.setViewport({width:1440,height:900});
  await page.goto(url.href);
  await page.waitForSelector(".plate.is-current");
  assert.equal(await page.$eval("h1", h=>h.textContent.trim()),"mina mankarious");
  await page.click('[aria-label="Next illustration"]');
  await page.waitForSelector(".plate-pastures.is-current");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector(".plate-city.is-current");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector(".plate:first-child.is-current");
  await page.click(".descend");
  await page.waitForFunction(()=>document.querySelector("#work").getBoundingClientRect().top<=125);
  console.log("Homepage gallery, keyboard controls and scrolling passed.");
  await page.setViewport({width:390,height:844});
  await page.goto(url.href);
  await page.click(".od-menu");
  await page.waitForSelector(".od-header.is-open");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".od-menu[aria-expanded=false]");
  await page.click(".od-menu");
  const follow = selector => Promise.all([page.waitForNavigation({waitUntil:"load"}),page.click(selector)]);
  await follow('.od-links [href="/articles"]');
  const count = () => page.$eval(".filter-count", el=>el.textContent);
  assert.equal(await count(),"26 of 26 essays");
  await page.select("#topic","faith");
  assert.equal(await count(),"3 of 26 essays");
  await page.select("#sort","oldest");
  assert.equal(await page.$eval(".essay-group:not([hidden]) li:not([hidden]) a",a=>a.pathname),"/articles/you-are-not-too-far-gone");
  await page.type("#q","zzznosuchtitle");
  await page.waitForSelector(".filter-empty",{visible:true});
  await page.$eval("#q", el=>{el.value="Grounded";el.dispatchEvent(new Event("input"))});
  assert.equal(await count(),"1 of 26 essays");
  await follow(".essay-group:not([hidden]) li:not([hidden]) a");
  await page.type("#nl-email","example@example.test");
  await page.click("[data-newsletter-form] button");
  await page.waitForFunction(()=>document.querySelector("#nl-status").innerText.includes("Thanks"));
  console.log("Mobile menu, search, topic filtering, date sort, article links and mock subscription passed.");
  const sitemap = await (await fetch(new URL("/sitemap.xml",url))).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname).concat("/diagnostic");
  const tab = page;
  await tab.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"reduce"}]);
  for (const [idx,path] of paths.entries()) {
    if (idx%15===0) console.log("Checking",path);
    await tab.setViewport({width:320,height:740});
    await tab.goto(new URL(path,url).href,{waitUntil:"load"});
    await tab.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => {
        img.loading="eager";
        return img.decode().catch(()=>null);
      }));
    });
    for (const width of [320,768,1366]) {
      if (width!==320) await tab.setViewport({width,height:960});
      const problems = await tab.evaluate(()=>{
        const errors=[];
        if (document.documentElement.scrollWidth>window.innerWidth+1) errors.push("overflow "+document.documentElement.scrollWidth);
        if (document.querySelectorAll('.od-brand img[src="/assets/mm.svg"]').length !== 2) errors.push("logo");
        if (/\b(Mina|Mankarious)\b/.test(document.body.innerText)) errors.push("uppercase name");
        if ([...document.images].some(img=>img.complete && !img.naturalWidth)) errors.push("broken image");
        if (document.querySelectorAll("h1").length!==1) errors.push("heading count");
        return errors;
      });
      if (problems.length) report(path+" "+width+" "+problems.join(" "));
    }
  }
  console.log(paths.length+" rendered pages checked at three widths.");
  assert.deepEqual([...notes],[]);
} finally {
  await browser.close();
}
