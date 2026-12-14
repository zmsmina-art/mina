(() => {
  const header = document.querySelector('.od-header');
  if (!header) return;
  const menu = header.querySelector('.od-menu');
  const links = header.querySelector('.od-links');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:600px)');

  function openMenu(open) {
    header.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) {
      links.scrollTop = 0;
      links.querySelector('a').focus({ preventScroll:true });
    }
  }
  menu.addEventListener('click', () => openMenu(!header.classList.contains('is-open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      openMenu(false);
      menu.focus({ preventScroll:true });
    }
  });
  function dismiss(e) {
    if (!header.contains(e.target) && header.classList.contains('is-open')) openMenu(false);
  }
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  links.addEventListener('click', () => openMenu(false));
  mobile.addEventListener('change', () => openMenu(false));
  window.addEventListener('pagehide', () => openMenu(false));

  // Track the reading position only on essay pages.
  const essay = document.querySelector('.essay-body');
  const bar = essay && document.createElement('div');
  if (bar) {
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  }

  let previous = 0, pending = false;
  function update() {
    pending = false;
    const y = window.scrollY;
    header.classList.toggle('is-top', y < 8);
    if (Math.abs(y - previous) >= 5 || y < 160) {
      header.classList.toggle('is-hidden', y > 160 && y > previous && !reduced.matches && !header.classList.contains('is-open'));
      previous = y;
    }
    if (bar) {
      const rect = essay.getBoundingClientRect();
      const progress = (.25 * innerHeight - rect.top) / Math.max(1, rect.height - .6 * innerHeight);
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, progress)) + ')';
    }
  }
  function requestUpdate() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('pageshow', update);
  update();


  // A cancelled or superseded browser transition should behave like a normal link.
  for (const name of ['pageswap','pagereveal']) {
    window.addEventListener(name, event => {
      const transition = event.viewTransition;
      if (!transition) return;
      transition.ready.catch(() => {});
      if (reduced.matches) transition.skipTransition();
    });
  }

  // Return the live DOM immediately when the reader starts typing,
  // filtering or scrolling while the browser is still showing its snapshot.
  function finishArrival() {
    document.activeViewTransition?.skipTransition();
  }
  for (const name of ['keydown', 'input', 'pointerdown', 'wheel', 'touchmove']) {
    document.addEventListener(name, finishArrival, {capture:true, passive:true});
  }

  // The same print appears in the arched illustrations on Book and Newsletter.
  const arch = document.querySelector('.mm-etching[data-illustration]');
  if (arch) {
    const activate = () => {
      if (reduced.matches) return;
      reduced.removeEventListener('change', activate);
      const scene=arch.dataset.illustration;
      const image=arch.querySelector('img');
      const loaded=image.complete ? Promise.resolve() : new Promise(resolve => {
        image.addEventListener('load',resolve,{once:true});
      });
      loaded.then(() => image.decode()).then(() => import('./landscape.js')).then(module => {
        const lining=document.createElement('div');
        lining.className='arch-art';
        lining.setAttribute('aria-hidden','true');
        arch.append(lining);
        module.landscape(arch,arch)(lining,scene,image);
      }).catch(() => { /* The original print remains visible without animation. */ });
    };
    reduced.addEventListener('change',activate);
    activate();
  }

  if (reduced.matches || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(entries => {
    const groups = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      const siblings = groups.get(target.parentElement) || 0;
      groups.set(target.parentElement, siblings + 1);
      target.style.setProperty('--stagger', Math.min(3, siblings) * 85 + 'ms');
      target.classList.add('surfaced');
      observer.unobserve(target);
    }
  }, { rootMargin:'0px 0px -3% 0px' });

  const blocks = '[data-reveal], #about .about-portrait, .mm-media-section, .mm-page-shell section[data-section-theme], .mm-page-shell .mm-author';
  document.querySelectorAll(blocks).forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) observer.observe(el);
  });
})();
