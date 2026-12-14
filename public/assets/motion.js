/* Motion runtime for the static pages.
 * Scrolling is left entirely to the browser: nothing here changes scroll
 * speed or moves content with the scroll position.
 * Scroll reveals, a header that tracks the section beneath it and tucks away
 * on scroll, reading progress on essays, and page transitions (native
 * cross-document view transitions where supported, a short fade elsewhere).
 * Only the header state runs when the reader prefers reduced motion.
 */
(function () {
  "use strict";
  window.__motion = true;

  var d = document;
  var root = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var norm = function (p) { return p.replace(/\/+$/, "") || "/"; };
  var inView = function (el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };

  /* Scroll reveals -------------------------------------------------------- */
  var revealables = Array.prototype.slice.call(d.querySelectorAll("[data-reveal]"));
  if (reduce || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    // Content already on screen at landing joins the end of the opening sequence;
    // after a page transition it is simply in place.
    var arrivedByTransition = root.classList.contains("vt");
    var firstBatch = true;
    var io = new IntersectionObserver(function (entries) {
      var base = firstBatch && !arrivedByTransition ? 0.5 : 0;
      firstBatch = false;
      entries.filter(function (e) { return e.isIntersecting; })
        .map(function (e) { return e.target; })
        .sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; })
        .forEach(function (el, i) {
          el.style.setProperty("--delay", (base + Math.min(i, 7) * 0.08).toFixed(2) + "s");
          el.classList.add("is-in");
          io.unobserve(el);
          setTimeout(function () { el.style.removeProperty("--delay"); }, 3200);
        });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0 });
    var observeAll = function () { revealables.forEach(function (el) { io.observe(el); }); };
    if (arrivedByTransition || !window.__landing) observeAll();
    else window.__landing.then(observeAll, observeAll);
  }

  /* Header: clear at the top, frosted below, light over white bands, and it
     tucks away while reading downward. ------------------------------------ */
  var header = d.querySelector(".site-header");
  var lightBands = Array.prototype.slice.call(d.querySelectorAll(".band.tone-light"));
  var lastY = window.scrollY;

  /* Reading progress on essays -------------------------------------------- */
  var essay = d.querySelector(".essay-body");
  var bar = null;
  if (essay && !reduce) {
    bar = d.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    d.body.appendChild(bar);
  }

  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY;

    if (header) {
      var mid = header.offsetHeight / 2;
      header.classList.toggle("is-top", y < 12);
      header.classList.toggle("on-light", lightBands.some(function (s) {
        var r = s.getBoundingClientRect();
        return r.top <= mid && r.bottom >= mid;
      }));
      if (!reduce) {
        if (y < 160 || header.contains(d.activeElement)) header.classList.remove("is-hidden");
        else if (Math.abs(y - lastY) > 4) header.classList.toggle("is-hidden", y > lastY);
      }
      lastY = y;
    }

    if (bar) {
      var start = essay.getBoundingClientRect().top + y - innerHeight * 0.3;
      var end = start + essay.offsetHeight - innerHeight * 0.4;
      var p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  if (header) header.addEventListener("focusin", function () { header.classList.remove("is-hidden"); });
  frame();

  if (reduce) return;

  /* Page transitions ------------------------------------------------------ */
  if ("onpageswap" in window) {
    // Pair the clicked essay title (or the essay heading being left) with the next page.
    window.addEventListener("pageswap", function (e) {
      if (!e.viewTransition || !e.activation || !e.activation.entry) return;
      e.viewTransition.ready.catch(function () {}); // skipped transitions are fine
      var to = norm(new URL(e.activation.entry.url).pathname);
      var here = norm(location.pathname);
      var named = [];
      var name = function (el, n) { el.style.viewTransitionName = n; named.push(el); };

      // Keep the portrait morph only when it is actually on screen.
      d.querySelectorAll(".hero-photo, .about-portrait").forEach(function (img) {
        if (!inView(img)) name(img, "none");
      });

      var data = null;
      if (/^\/articles\/(?!tag\/)[^/]+$/.test(to)) {
        var titles = d.querySelectorAll('a[href^="/articles/"] .essay-title, a[href^="/articles/"] .article-related-title');
        for (var i = 0; i < titles.length; i++) {
          if (norm(new URL(titles[i].closest("a").href).pathname) === to && inView(titles[i])) {
            name(titles[i], "essay-title");
            data = { to: to };
            break;
          }
        }
      }
      if (!data) {
        var h1 = d.querySelector(".article-shell > h1");
        if (h1 && inView(h1)) { name(h1, "essay-title"); data = { from: here }; }
      }
      try { if (data) sessionStorage.setItem("vt-title", JSON.stringify(data)); } catch (_) {}
      var clear = function () {
        named.forEach(function (el) { el.style.viewTransitionName = ""; });
      };
      e.viewTransition.finished.then(clear, clear);
    });
  } else {
    // Fallback: fade the page out before following internal links.
    d.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (norm(url.pathname) === norm(location.pathname) && url.search === location.search) return;
      e.preventDefault();
      root.classList.add("is-leaving");
      setTimeout(function () { location.href = url.href; }, 300);
    });
  }
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) root.classList.remove("is-leaving");
  });
})();
