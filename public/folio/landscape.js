import { createFlight } from './flight.js';
import { createGrove } from './grove.js';
import { createSurfaces, crest, drawStrokes } from './surfaces.js';

const W = 1672, H = 941;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const key = 'mina:still-landscape';

// Adjacent blank paper occludes the stationary birds while the flight layer
// is active. Keep the edges inside the sky, clear of the clouds and sun.
const sky = {
  calling: [[1474,154,96,87,1300,62], [1485,326,76,65,1580,321]],
  city: [[1019,247,60,50,945,246], [1087,212,55,43,988,208], [1462,276,37,23,884,260]],
};

function skyLayer(image,scene) {
  const masks = (sky[scene] || []).map(([x,y,w,h,sx,sy]) => {
    const patch = document.createElement('canvas');
    patch.width = w;
    patch.height = h;
    const ctx = patch.getContext('2d');
    // Use the same print coordinates at every density. The small canvas
    // clips the draw to the patch, independent of srcset's naturalWidth.
    ctx.drawImage(image,-sx,-sy,W,H);
    ctx.globalCompositeOperation='destination-in';
    for (const line of [ctx.createLinearGradient(0,0,w,0),ctx.createLinearGradient(0,0,0,h)]) {
      line.addColorStop(0,'transparent');
      line.addColorStop(.07,'black');
      line.addColorStop(.93,'black');
      line.addColorStop(1,'transparent');
      ctx.fillStyle=line;
      ctx.fillRect(0,0,w,h);
    }
    return {x,y,patch};
  });
  return ctx => {
    for (const {x,y,patch} of masks) ctx.drawImage(patch,x,y);
  };
}

function wash(ctx, t, wind, solid) {
  const breaks = [[127,830], [292,792], [424,816], [589,862], [860,801],
    [935,808], [1032,774], [1103,793], [1285,845], [1548,834]];
  ctx.save();
  ctx.fillStyle=ctx.strokeStyle='#fff8e7';
  ctx.lineCap='round';
  for (let i=0;i<breaks.length;i++) {
    const [cx,cy] = breaks[i];
    const [x,y] = solid ? crest(cx,cy,t) : breaks[i];
    const height = solid ? Math.min(1,Math.max(0,(cy-y+5)/13)) : .55+.37*Math.sin(2*t+i*7);
    const power = .18+height*.82;
    for (let j=0;j<15;j++) {
      const n = i*37+j;
      const a = (t*(1.13+.22*Math.cos(n*11)) + n*.618) % 1;
      const dx = Math.sin(n*131)*38;
      const rise = power*(12+18*(1+Math.sin(n*19)));
      const drop = 4*a*(1-a)*rise;
      ctx.globalAlpha = (.48+.42*height)*Math.sin(Math.PI*a);
      ctx.beginPath();
      ctx.arc(x+dx-(18+24*wind)*a, y+Math.abs(dx)*.24+6-drop, .9+.65*Math.sin(n), 0, Math.PI*2);
      ctx.fill();
    }
    // Short calligraphic lines of foam break along the crest.
    for (let j=0;j<5;j++) {
      const phase=(i*.41+t*.39+j*.72)%1;
      const fx=x+69-127*phase, fy=y+9*Math.sin(j*7)+1+Math.abs(phase-.5)*21;
      ctx.lineWidth=.82+j*.2;
      ctx.globalAlpha=.75*power*Math.sin(Math.PI*phase);
      ctx.beginPath();
      ctx.moveTo(fx,fy);
      ctx.quadraticCurveTo(fx-9,fy-4,fx-22,fy+.75);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function canvasLayer(kind) {
  const layer = document.createElement('canvas');
  layer.className='illustration-layer '+kind;
  layer.width=W;
  layer.height=H;
  layer.setAttribute('aria-hidden','true');
  return layer;
}

function motionButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'motion-toggle';
  button.hidden = true;
  button.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path class="pause" d="M6.7 4.5h3v15h-3zM14.3 4.5h3v15h-3z"/><path class="play" d="M6 4v16l13-8z"/></svg>';
  return button;
}

export function landscape(container,controls) {
  const button=motionButton();
  controls.append(button);
  const details=canvasLayer('details');
  const ctx=details.getContext('2d');
  if (!ctx) return () => {};
  const mesh=canvasLayer('surfaces');
  let render, skyPaper, flight, grove, active, image, scene;
  let visible=false, ready=false, paused=false, frame, last=0, time=0;
  try { paused = sessionStorage.getItem(key)==='yes'; } catch { /* Storage optional. */ }

  // Match the two canvases to the print's physical pixels on small displays.
  // Keep the coordinate system fixed so the pen strokes scale with the artwork.
  function fitLayers() {
    const pixels = active.getBoundingClientRect().width * window.devicePixelRatio;
    const width = Math.min(W,Math.max(1152,Math.ceil(pixels)));
    if (details.width === width) return;
    const height = Math.round(H * width / W);
    for (const layer of [mesh,details]) {
      layer.width = width;
      layer.height = height;
    }
    ctx.setTransform(width/W,0,0,height/H,0,0);
  }

  function paint() {
    const wind=.5+.23*Math.sin(1.38*time)+.17*Math.sin(2.17*time+.95)+.1*Math.cos(.72*time);
    const water=scene!=='pastures';
    if (water && render) render(scene,image,time,wind);
    ctx.clearRect(0,0,W,H);
    if (water && !render) drawStrokes(ctx,scene,time,wind);
    skyPaper(ctx);
    if (grove) grove(ctx,time,wind);
    if (scene==='calling') wash(ctx,time,wind,!!render);
    flight(ctx,time);
  }

  // Preserve the last frame through the ink reveal so the outgoing birds
  // and sail don't snap back to their printed positions at the first touch.
  function hold() {
    const snapshot=canvasLayer('outgoing');
    const copy=snapshot.getContext('2d');
    if (!copy) return;
    if (render && scene!=='pastures') {
      paint();
      copy.drawImage(mesh,0,0,W,H);
    }
    copy.drawImage(details,0,0,W,H);
    active.append(snapshot);
    setTimeout(() => snapshot.remove(),950);
  }

  function advance(now) {
    if (now-last >= 1000/30-1) {
      // Don't jump ahead when the reader returns to a suspended tab.
      time += last ? Math.min(.08,(now-last)*.001) : 0;
      last=now;
      paint();
    }
    frame=requestAnimationFrame(advance);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    button.hidden=motion.matches || !image;
    button.title=paused ? 'Play animation' : 'Pause animation';
    button.setAttribute('aria-label',button.title);
    if (motion.matches || !image) {
      details.remove();
      mesh.remove();
      ready=false;
      return;
    }
    if (!visible || document.hidden || (paused && !ready)) return;
    fitLayers();
    if (!ready) {
      if (scene!=='pastures') {
        if (render===undefined) render=createSurfaces(mesh);
        if (render) active.append(mesh);
      } else mesh.remove();
      active.append(details);
      flight=createFlight(scene);
      grove=scene==='calling' ? null : createGrove(scene);
      skyPaper=skyLayer(image,scene);
      ready=true;
    }
    paint();
    if (!paused) frame=requestAnimationFrame(advance);
  }

  function stop() {
    cancelAnimationFrame(frame);
    last=0;
  }
  button.addEventListener('click', () => {
    paused=!paused;
    try { sessionStorage.setItem(key,paused?'yes':'no'); } catch { /* In-memory preference. */ }
    sync();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    });
    observer.observe(container);
  } else visible=true;
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(container);
  else window.addEventListener('resize',sync);
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',sync);
  mesh.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    render=null;
    mesh.remove();
  });
  mesh.addEventListener('webglcontextrestored', () => {
    render=undefined;
    ready=false;
    sync();
  });
  function refreshPrint() {
    // Rotation can make the browser replace the original image with a larger one.
    if (!ready) return;
    skyPaper=skyLayer(image,scene);
    sync();
  }
  return (plate,name,source) => {
    if (active===plate) return;
    if (ready && visible && !motion.matches) hold();
    plate.querySelector(".outgoing")?.remove();
    details.remove();
    mesh.remove();
    active=plate;
    scene=name;
    image?.removeEventListener('load',refreshPrint);
    image=source;
    image.addEventListener('load',refreshPrint);
    ready=false;
    time=0;
    sync();
  };
}
