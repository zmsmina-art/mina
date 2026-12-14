/* Loaded render-blocking in <head>, so it runs before first paint.
 * 1. Marks the document as JS-capable (scroll reveals hide content only then).
 * 2. Holds the opening animation until the display fonts and the portrait are
 *    ready (adds .is-ready, capped at 900ms), so nothing swaps mid-motion.
 * 3. On arrival through a cross-document view transition, skips the opening
 *    (.vt), keeps on-screen content in place while the slide plays (.vt-live),
 *    and pairs the essay title the reader came from with its counterpart here.
 */
(function (d) {
  "use strict";
  var root = d.documentElement;
  root.classList.add("js");

  // If motion.js never runs (blocked, offline), never leave content hidden.
  setTimeout(function () { if (!window.__motion) root.classList.remove("js"); }, 3500);
  // The homepage portrait waits for the warp (network.js); never wait forever.
  setTimeout(function () { root.classList.add("warp-done"); }, 7000);

  /* Opening readiness ----------------------------------------------------- */
  var settle = function (p) { return p.then(function () {}, function () {}); };
  var fonts = d.fonts && d.fonts.load
    ? settle(Promise.all([d.fonts.load("300 1em Switzer"), d.fonts.load("400 1em Switzer"), d.fonts.load("400 1em Newsreader")]))
    : Promise.resolve();
  var portrait = new Promise(function (resolve) {
    var check = function () {
      var img = d.querySelector(".hero-photo img, .about-portrait img");
      if (!img) return resolve();
      if (img.decode) img.decode().then(resolve, resolve);
      else if (img.complete) resolve();
      else { img.addEventListener("load", resolve); img.addEventListener("error", resolve); }
    };
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", check);
    else check();
  });
  var cap = new Promise(function (resolve) { setTimeout(resolve, 900); });
  window.__landing = Promise.race([Promise.all([fonts, portrait]), cap]).then(function () {
    root.classList.add("is-ready");
  });

  /* Page-transition arrivals ---------------------------------------------- */
  var KEY = "vt-title";
  var norm = function (p) { return p.replace(/\/+$/, "") || "/"; };
  var inView = function (el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };

  window.addEventListener("pagereveal", function (e) {
    if (!e.viewTransition) return;
    e.viewTransition.ready.catch(function () {}); // skipped transitions are fine
    root.classList.add("vt", "vt-live");
    var live = function () { root.classList.remove("vt-live"); };
    e.viewTransition.finished.then(live, live);

    var data = null;
    try { data = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch (_) {}
    if (!data) return;

    var here = norm(location.pathname);
    var target = null;
    if (data.to && data.to === here) {
      target = d.querySelector(".article-shell > h1");
    } else if (data.from) {
      var titles = d.querySelectorAll('a[href^="/articles/"] .essay-title, a[href^="/articles/"] .article-related-title');
      for (var i = 0; i < titles.length; i++) {
        var link = titles[i].closest("a");
        if (norm(new URL(link.href).pathname) === data.from && inView(titles[i])) { target = titles[i]; break; }
      }
    }
    if (!target) return;
    target.style.viewTransitionName = "essay-title";
    var clear = function () { target.style.viewTransitionName = ""; };
    e.viewTransition.finished.then(clear, clear);
  });
})(document);
