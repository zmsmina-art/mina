// World units at the near plane are the original engraving's pixels.
// The camera eases toward the reader's pointer without moving the type.
const limit = n => Math.max(-1, Math.min(1, n));
const PI = Math.PI;

export function createCamera(container) {
  const stage = container.closest('.voyage') || container;
  let px=0, py=0, x=0, y=0, travel=0;
  let bounds;
  stage.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const box = bounds || (bounds = stage.getBoundingClientRect());
    px = limit(2*(e.clientX-box.left)/box.width-1);
    py = limit(2*(e.clientY-box.top)/box.height-1);
  }, {passive:true});
  stage.addEventListener('pointerleave', () => { px=py=0; });
  let scroll=0;
  function measure() {
    bounds = stage.getBoundingClientRect();
    scroll = stage === container ? 0 : Math.max(0, limit(-bounds.top/bounds.height));
  }
  window.addEventListener('scroll', measure, {passive:true});
  window.addEventListener('resize', measure, {passive:true});
  measure();

  return (scene,t,dt) => {
    const follow = 1 - Math.exp(-dt*4.6);
    x += (px-x)*follow;
    y += (py-y)*follow;
    travel += (scroll-travel)*follow;
    const sea = scene === 'calling';
    const direction = scene === 'city' ? -1 : 1;
    const swell = 2*PI*t/6.8;
    // Start at the original framing, push in as the print comes to life,
    // then open up to a slow surveying arc. Scrolling advances into the scene.
    const enter = 1-Math.exp(-1.55*t)*(1+1.55*t);
    const push = t*t*Math.exp(2-t)/4;
    return {
      x: enter*(x*19 + direction*10*Math.sin(t*.35)) - direction*10*push,
      y: enter*(y*9 + 4*Math.sin(t*.41) + (sea ? 2*Math.sin(swell) : 0) - 13*travel),
      z: enter*(84 + 15*Math.sin(t*.29) + 107*travel) + 64*push,
    };
  };
}

// Matching projection for small foreground ink strokes on the canvas.
// d is normalized inverse distance, with 1 at the foreground.
export function project(ctx, view, d) {
  if (!view) return;
  const k = 1 / (1-view.z*d/1500);
  ctx.translate(1090,561);
  ctx.scale(k,k);
  ctx.translate(-1090-view.x*d,-561-view.y*d);
}
