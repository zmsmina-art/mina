// Positions and lengths are in the original print's coordinates. Project each
// wing through the bird's changing heading, pitch and bank before inking it.
const { sin, cos, PI } = Math;
const turn = 2 * PI;
const east = a => Math.max(0, cos(a));
const west = a => Math.max(0, -cos(a));
const ink = '#51627d';
const paper = '#fff6e4';
const blend = (a, b, t) => a + (b - a) * t;
const limit = t => Math.min(1, Math.max(0, t));
const smooth = t => limit(t) ** 2 * (3 - 2 * limit(t));
const point = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t];
const mix = (a, b, t) => [blend(a[0], b[0], t), blend(a[1], b[1], t)];
const join = (a, b, c, d) => [a[0] * b + c[0] * d, a[1] * b + c[1] * d];

function wash(ctx, from, to) {
  const g = ctx.createLinearGradient(...from, ...to);
  g.addColorStop(0, paper);
  g.addColorStop(.5, '#e9e2d7');
  g.addColorStop(1, '#687894');
  return g;
}

function wing(ctx, f, out, up, side, beat, power, near) {
  // Lead the stroke at the shoulder. The primaries lag the wrist and
  // sweep back on the recovery stroke, opening again for the downstroke.
  const fold = Math.max(0, -sin(beat)) * power;
  const spread = a => join(out, side * cos(a), up, sin(a));
  const arm = spread(.23 + power * .91 * cos(beat));
  const wrist = spread(.35 + power * .86 * cos(beat - .27) - fold * .17);
  const hand = spread(.02 + power * 1.09 * cos(beat - .61) - .27 * fold);
  const shoulder = join(f, 3, up, 3);
  const elbow = point(point(shoulder, arm, 15), f, -3 - fold * 4);
  const knuckle = point(point(elbow, wrist, 14 - 3 * fold), f, 8);
  const wingtip = point(point(knuckle, hand, 29), f, -6 - 12 * fold);
  const trailing = join(f, -9, up, -3);
  const edge = point(point(knuckle, f, -18), up, -8);
  const spine = point(point(knuckle, f, -7), up, -2.2);
  const barbs = [];
  // The outer flight feathers fan out individually from the hand.
  for (let i = 0; i <= 8; i++) {
    const p = i / 8;
    const s = sin(p * PI / 2);
    const tip = point(point(mix(wingtip, edge, p * (p * .55 + .45)), f, -14 * s * (1 - p)), up, -8 * s * (1 - p));
    barbs.push([tip, mix(spine, edge, .76 * p)]);
  }
  for (let i = 1; i <= 7; i++) {
    const p = i / 7;
    const tip = point(point(mix(edge, trailing, p), f, -3.3 * sin(p * PI)), up, -2.7 * sin(p * PI));
    barbs.push([tip, mix(spine, shoulder, p)]);
  }

  ctx.beginPath();
  ctx.moveTo(...shoulder);
  ctx.bezierCurveTo(...elbow, ...point(elbow, f, 8), ...mix(knuckle, wingtip, .03));
  ctx.bezierCurveTo(...mix(knuckle, wingtip, .26), ...point(mix(knuckle, wingtip, .67), up, -4), ...wingtip);
  for (let i = 1; i < barbs.length; i++) {
    const [tip, base] = barbs[i];
    const notch = mix(mix(barbs[i - 1][0], tip, .53), base, i < 5 ? .19 : .08);
    ctx.quadraticCurveTo(...mix(barbs[i - 1][0], tip, .25), ...notch);
    ctx.quadraticCurveTo(...mix(barbs[i - 1][0], tip, .69), ...tip);
  }
  ctx.fillStyle = wash(ctx, wingtip, shoulder);
  ctx.strokeStyle = ink;
  ctx.lineWidth = .88;
  ctx.fill();
  // Let the shadow pass from one wing to the other as the bird banks.
  const shadow = .5 + (near ? -.5 : .5) * smooth(Math.abs(f[0]) * 2.7);
  ctx.fillStyle = 'rgba(38,57,88,' + (.42 * shadow) + ')';
  ctx.fill();
  ctx.stroke();

  // Short curved hatch marks on the coverts, pale edges on the long quills.
  ctx.save();
  ctx.clip();
  ctx.lineWidth = .5;
  ctx.strokeStyle = '#586d8a';
  ctx.beginPath();
  for (const [tip, base] of barbs) {
    ctx.moveTo(...base);
    ctx.quadraticCurveTo(...point(mix(tip, base, .4), up, -1.4), ...tip);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(...shoulder);
  ctx.quadraticCurveTo(...point(elbow, f, -1.5), ...point(knuckle, hand, 5));
  ctx.quadraticCurveTo(...spine, ...mix(edge, spine, .58));
  ctx.quadraticCurveTo(...point(elbow, f, -7), ...trailing);
  ctx.fillStyle = '#55698a94';
  ctx.fill();
  ctx.strokeStyle = '#fef1ddbd';
  ctx.lineWidth = .93;
  ctx.beginPath();
  ctx.moveTo(...point(shoulder, up, -1.7));
  ctx.bezierCurveTo(...point(elbow, up, -1.8), ...point(elbow, f, 3), ...point(knuckle, hand, 3));
  ctx.stroke();
  ctx.restore();
}

function dove(ctx, pose, t, seed) {
  const { x, y, yaw, pitch, scale, opacity = 1 } = pose;
  const power = smooth((cos(t * (1.62 + seed * .06) + seed) + .1) * 1.65);
  const beat = t * turn * (2.1 + seed * .09) + 1.62 - seed * .31 + .22 * sin(t * 3);
  const lift = power * cos(beat);
  const bank = .53 * sin(yaw) + .16 * sin(t * .9 + seed);
  const f = [cos(yaw) * cos(pitch), sin(pitch)];
  const h = [sin(yaw), 0];
  const v = [cos(yaw) * sin(pitch), -cos(pitch)];
  const out = join(h, cos(bank), v, sin(bank));
  const up = join(v, cos(bank), h, -sin(bank));
  const side = cos(yaw) < 0 ? 1 : -1;
  ctx.save();
  ctx.translate(x, y + 1.5 * scale * lift);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= opacity * (.63 + .36 * scale);
  ctx.lineJoin = ctx.lineCap = 'round';

  wing(ctx, f, out, up, -side, beat, power, false);

  const q = Math.abs(f[0]);
  // The fan tilts in a turn and narrows in side view. Shade toward the rump.
  const rump = join(f, -12, up, -.7);
  const rear = point(point(rump, f, -18), up, -6 + .6 * lift);
  const fan = point(out, up, .3);
  const tail = () => {
    ctx.fillStyle = wash(ctx, rear, rump);
    ctx.strokeStyle = ink;
    ctx.lineWidth = .67;
    for (let i = -4; i <= 4; i++) {
      const tip = point(point(rear, fan, i * (2.24 + .25 * power)), f, i * i * .26);
      ctx.beginPath();
      ctx.moveTo(...point(rump, fan, i * 1.1));
      ctx.lineTo(...point(tip, fan, -1.7));
      ctx.quadraticCurveTo(...point(tip, f, -2.9), ...point(tip, fan, 1.7));
      ctx.lineTo(...point(rump, fan, i * 1.1 + 1.2));
      ctx.fill();
      ctx.stroke();
    }
  };

  const approaching = sin(yaw) > 0;
  if (approaching) tail();
  ctx.save();
  ctx.scale(-side, 1);
  ctx.rotate(pitch * q);
  const front = 18 * q;
  const back = -7 - 10 * q;
  const head = -4.5 + .52 * lift;
  const chin = head + 1;
  ctx.beginPath();
  ctx.moveTo(front + 4.3, chin);
  ctx.bezierCurveTo(front + 4.5, head - 4, front + .8, head - 6, front - 5, head - 2.8);
  ctx.bezierCurveTo(front - 8, head - 1, back - 1, -5, back, 1.6);
  ctx.bezierCurveTo(back + 1, 7.5, 4, 11.7, front + 4.3, chin);
  ctx.fillStyle = wash(ctx, [front * .6, -3], [front * .6 - 3, 8]);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = .9;
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    ctx.moveTo(back + 2, 1 + i * .68);
    ctx.quadraticCurveTo(0, 4 + i * .65, front + 1, chin + i * .7);
  }
  ctx.strokeStyle = '#5369896b';
  ctx.lineWidth = .52;
  ctx.stroke();
  if (approaching || q > .46) {
    ctx.beginPath();
    ctx.moveTo(front + 3.8, chin - 2.3);
    ctx.lineTo(front + 9 * q, chin + 2.6);
    ctx.lineTo(front + 2, chin);
    ctx.fillStyle = '#203859';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(front + .7, head - .55, 1.23, 0, turn);
    ctx.fill();
  }
  ctx.restore();
  if (!approaching) tail();
  wing(ctx, f, out, up, side, beat, power, true);
  ctx.restore();
}

// Horizontal orbits are foreshortened into the sky. The pitch follows
// the local climb rate, and the turning birds diminish with distance.
function circuit(t, angle, rate, cx, radius, size, height) {
  const a = angle + rate * t;
  const slope = (height(a + .01) - height(a - .01)) / (.02 * radius);
  return {
    x: cx + radius * cos(a),
    y: height(a) + 3 * sin(.7 * t + angle),
    yaw: a + PI / 2 + .26 * cos(a) ** 9,
    pitch: Math.atan(slope) * .65 - .09,
    scale: size * (1 + .29 * cos(a - .7)),
  };
}

const flights = {
  calling: [
    t => circuit(t, .57, .252, 1238, 338, .78,
      a => 182 + 82 * west(a) ** 2 + 58 * east(a) ** 4),
    t => circuit(t, .165, .252, 1215, 308, .55,
      a => 179 + 200 * east(a) ** 5 + 24 * west(a) ** 2),
  ],
  city: [
    t => circuit(t, 4.21, .213, 1192, 297, .61,
      a => 218 + 91 * west(a) ** 2 + 54 * east(a) ** 2 - 46 * sin(a)),
    t => circuit(t, 4.46, .213, 1192, 297, .5,
      a => 197 + 49 * west(a) ** 2 + 16 * east(a) ** 2 - 28 * sin(a)),
    t => circuit(t, 6.2, .213, 1241, 240, .235,
      a => 156 + 132 * east(a) ** 4 + 10 * sin(a)),
  ],
};

export function createFlight(scene) {
  const birds = flights[scene];
  return function draw(ctx, t) {
    if (birds) {
      birds.forEach((path, index) => dove(ctx, path(t), t, index + .14));
    } else if (scene === 'pastures') {
      for (let i = 0; i < 2; i++) {
        const p = (t % 26 - 1.6 - i * .98) / 9;
        if (p <= 0 || p >= 1) continue;
        dove(ctx, {
          x: 839 + p * 307,
          y: 411 - p * 160 - sin(p * PI) * 34 + i * 11,
          yaw: -.86 + p * .32,
          pitch: -.28 - .15 * cos(p * PI),
          scale: .29 - .12 * p,
          opacity: smooth(p * 6) * smooth((1 - p) * 5),
        }, t, i);
      }
    }
  };
}
