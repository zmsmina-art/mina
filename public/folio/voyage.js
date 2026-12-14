(() => {
  const voyage = document.querySelector('.voyage');
  const art = voyage.querySelector('.voyage-art');
  const caption = voyage.querySelector('.caption');
  const scenes = [
    { name:'The Calling', description:'Three fishermen cast a net into the sunlit sea.', number:'I', file:'calling', image:art.querySelector('img') },
    { name:'Green Pastures', description:'A shepherd watches over a flock in an olive grove above a river.', number:'II', file:'pastures' },
    { name:'A City on a Hill', description:'Three travelers approach a walled city in the morning light.', number:'III', file:'city' },
  ];
  let requested = 0;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let draw;
  let current=0;
  function renderScene() {
    const { image, file } = scenes[current];
    if (image?.naturalWidth) draw?.(image.closest('.plate'),file,image);
  }
  function animate() {
    if (draw || reduced.matches) return;
    import('./landscape.js').then(({landscape})=>{
      draw=landscape(art,controls);
      renderScene();
    }).catch(()=>{ /* Static gallery remains usable if optional motion fails to load. */ });
  }
  reduced.addEventListener('change', animate);
  // A density change during rotation can cancel an in-flight decode.
  scenes[0].image.addEventListener('load',renderScene,{once:true});
  art.addEventListener('animationend', e => {
    if (e.animationName === 'develop') e.target.classList.remove('reveal');
  });

  function load(index) {
    const scene = scenes[index];
    if (!scene.image) {
      const image = new Image();
      image.alt = '';
      const plate = document.createElement('div');
      plate.className = 'plate plate-' + scene.file;
      const picture = document.createElement('picture');
      const source = document.createElement('source');
      source.type = 'image/avif';
      source.sizes = art.querySelector('source').sizes;
      source.srcset = '/folio/prints/' + scene.file + '-1152.avif 1152w, /folio/prints/' + scene.file + '.avif 1672w';
      picture.append(source,image);
      plate.append(picture);
      image.src = '/folio/' + scene.file + '.webp';
      art.append(plate);
      scene.image = image;
    }
    return scene.image;
  }
  async function change(step) {
    const index = requested = (requested + step + scenes.length) % scenes.length;
    const next = load(index);
    try {
      await next.decode();
    } catch {
      if (!next.complete) {
        await new Promise(resolve => {
          next.addEventListener('load',resolve,{once:true});
          next.addEventListener('error',resolve,{once:true});
        });
      }
      if (scenes[index].image !== next) return;
      if (!next.naturalWidth) {
        next.closest('.plate')?.remove();
        scenes[index].image = null;
        if (requested === index) caption.textContent = 'Unable to load illustration';
        return;
      }
    }
    if (requested !== index || scenes[index].image !== next) return;
    for (const plate of art.querySelectorAll('.plate')) {
      plate.classList.toggle('is-current', plate === next.closest('.plate'));
      plate.classList.toggle('reveal', plate === next.closest('.plate') && !reduced.matches);
    }
    current=index;
    renderScene();
    const number = document.createElement('span');
    number.textContent = scenes[index].number;
    const description = document.createElement('span');
    description.className = 'sr-only';
    description.textContent = '. ' + scenes[index].description;
    caption.replaceChildren(number, ' ' + scenes[index].name, description);
    if (!reduced.matches) caption.animate?.([
      { opacity:0, transform:'translateY(8px)' }, { opacity:1, transform:'none' }
    ], { duration:570, easing:'cubic-bezier(.22,.75,.23,1)' });
  }
  const controls = voyage.querySelector('.plates');
  controls.querySelectorAll('button').forEach((el, index) => el.addEventListener('click', () => change(index ? 1 : -1)));
  controls.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') change(1);
    if (e.key === 'ArrowLeft') change(-1);
  });
  animate();
  let origin;
  voyage.addEventListener('touchstart', e => { origin = e.touches.length === 1 ? e.touches[0] : null; }, { passive:true });
  voyage.addEventListener('touchcancel', () => { origin=null; }, { passive:true });
  voyage.addEventListener('touchend', e => {
    if (!origin) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(60, 2 * Math.abs(dy))) change(dx < 0 ? 1 : -1);
    origin = null;
  }, { passive:true });
  // Fetch just the requested print on touch. Mouse hover can anticipate a click.
  controls.querySelectorAll('button:not(.motion-toggle)').forEach((button,i) => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !navigator.connection?.saveData) {
        load((requested + (i ? 1 : -1) + scenes.length) % scenes.length);
      }
    });
  });
})();
