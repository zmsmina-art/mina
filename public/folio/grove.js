import { project } from './camera.js';

// Each pen stroke is anchored to a stem in a 1672 × 941 print.
// The rows give the root, elbow, tip, and weight of the stroke.
const meadow = {
  twigs: [
    [1112,180,1073,194,1034,179,13],
    [1159,162,1121,145,1116,115,14],
    [1161,167,1136,204,1107,219,14],
    [1223,156,1198,123,1201,86,13],
    [1275,189,1251,201,1242,225,13],
    [1355,146,1346,123,1312,104,12],
    [1388,241,1378,266,1340,279,12],
    [1493,153,1453,170,1446,197,12],
    [1532,342,1485,353,1443,351,12],
    [1610,205,1578,224,1558,250,12],
    [1619,247,1633,280,1657,286,12]
  ],
  // The last number on a stalk is the length of the ear of grain.
  reeds: [
    [5,927,27,801,85,771,4],
    [23,919,44,844,115,806,2.5],
    [29,926,91,822,156,826,4],
    [86,928,150,793,232,784,2,69],
    [122,936,159,859,215,835,4],
    [179,951,208,830,294,799,3],
    [228,945,286,858,353,855,1.8,57],
    [292,939,337,889,384,889,3],
    [483,951,519,849,555,842,2,38],
    [517,948,523,911,598,875,2.5],
    [882,893,882,839,854,822,2],
    [899,900,910,843,898,826,2,26],
    [1172,952,1160,844,1115,830,3],
    [1167,944,1167,862,1197,821,2,47],
    [1170,940,1194,876,1246,864,3],
    [1195,943,1241,859,1317,863,3],
    [1250,946,1302,880,1368,908,3],
    [1495,956,1507,882,1533,845,2],
    [1538,947,1541,847,1625,793,2,50],
    [1554,944,1584,846,1668,841,4],
    [1577,937,1619,859,1690,858,3],
    [1598,950,1646,883,1685,895,4]
  ],
  // Reflective strips between the rocks, from the bend to the lower pool.
  water: [
    [494,720,524],[528,735,579],[535,741,586],[508,752,539],
    [477,764,505],[451,772,484],[564,805,602],[601,813,635],
    [684,829,715],[726,838,783],[701,844,778],[683,850,728],
    [671,877,710],[706,881,771],[746,887,797],[768,897,807],
    [817,909,882],[797,923,921],[749,933,971]
  ]
};

const hill = {
  twigs: [
    [1669,234,1646,226,1624,199,11],
    [1626,276,1608,257,1569,231,11],
    [1597,342,1554,333,1537,297,11],
    [1581,338,1549,343,1509,357,10],
    [1531,438,1499,409,1472,407,11],
    [1480,466,1456,463,1425,438,12],
    [1444,487,1417,494,1385,477,11],
    [1447,495,1412,511,1399,540,11],
    [1498,484,1480,526,1451,537,11]
  ],
  reeds: [
    [2,900,17,798,60,758,9],
    [3,896,33,796,99,783,7],
    [20,934,40,813,124,750,2,48],
    [29,926,84,798,163,818,9],
    [70,945,91,854,164,849,7],
    [149,950,135,855,215,815,10],
    [165,943,192,835,254,841,5],
    [163,943,219,869,269,890,9],
    [273,963,312,837,386,829,5],
    [322,942,378,851,434,884,7],
    [956,832,949,800,925,781,4],
    [951,833,963,785,978,778,3],
    [1045,836,1040,787,1011,773,4],
    [1042,836,1053,787,1089,775,4],
    [1167,847,1166,780,1218,765,4],
    [1162,846,1133,775,1095,768,4],
    [1409,952,1366,859,1310,883,6],
    [1439,948,1413,843,1358,811,6],
    [1454,906,1454,830,1427,805,6],
    [1518,947,1475,806,1525,788,8],
    [1580,946,1565,787,1498,751,10],
    [1593,940,1588,784,1643,735,9],
    [1595,947,1599,844,1664,827,8],
    [1613,938,1612,780,1691,753,7],
    [1624,960,1646,870,1699,862,7]
  ],
  water: [
    [236,780,405],[217,790,352],[239,798,318],[258,805,403],
    [297,813,551],[366,818,621],[419,823,657],[433,831,728],
    [476,841,674],[683,845,827],[245,824,366]
  ]
};

const indigo = '#152d52';
const paper = '#eee2cc';
const stream = [[664,853,61,-6,19],[764,900,44,12,17]];
const { sin, cos, PI } = Math;

// A pointed, cut leaf in local coordinates, with a second slender cut down
// its illuminated side. The same strokes, in reverse, form the wheat ears.
function makeBud(tone) {
  const shape = new Path2D('M0 0 Q.35 -.56 1 0 Q.47 .44 0 0');
  const light = new Path2D('M.075 0 Q.37 -.44 .93 -.02 Q.56 -.075 .075 0 M.12 .02 Q.46 .29 .84 .04 Q.45 .12 .12 .02');
  return (ctx, x, y, angle, length, width, grain, glint) => {
    const c = cos(angle), s = sin(angle);
    ctx.save();
    ctx.transform(c * length, s * length, -s * width, c * width, x, y);
    ctx.fillStyle = grain ? paper : tone;
    ctx.fill(shape);
    ctx.globalAlpha *= glint;
    ctx.fillStyle = grain ? indigo : paper;
    ctx.fill(light);
    ctx.restore();
  };
}

function stems(rows, leafy, random) {
  return rows.map(([x,y,cx,cy,tx,ty,size,ear = 0]) => {
    const dx = tx-x, dy = ty-y;
    const length = Math.hypot(dx,dy);
    const buds = [];
    if (leafy || ear) {
      const pairs = Math.round((ear || length) / (leafy ? 13 : 12));
      const start = ear ? 1 - ear / length : .12;
      for (let i = 0; i < pairs; i++) {
        for (const side of [-1,1]) {
          buds.push({
            u:start + (1-start)*(i + (side > 0 ? .23 : 0))/pairs,
            tilt:side*((leafy ? .66 : .39)+.16*random()),
            size:(leafy ? size*1.22 : 16)*(.83+.29*random()),
            phase:random()*6.28
          });
        }
      }
      buds.push({u:1, tilt:0, size:leafy ? size*1.2 : 13, phase:0});
    }
    return { x,y, ax:cx-x, ay:cy-y, dx,dy, size,buds,leafy,ear, phase:random()*6.28 };
  });
}

// Root and first tangent are much stiffer than the free end. Neighboring
// branches catch a traveling gust together, then their individual tips turn.
function drawStem(ctx, stem, bud, t, wind) {
  const {x,y,ax,ay,dx,dy,size,buds,leafy,ear,phase} = stem;
  const wave = sin(t*2.1 - x*.018) + .46*sin(t*3.4 - x*.023 + phase);
  const a = (.04 + .045*wind)*wave + (wind-.45)*.075;
  const c = cos(a), s = sin(a);
  const ex = x + dx*c - dy*s, ey = y + dx*s + dy*c;
  const cx = x + ax - ay*a*.33, cy = y + ay + ax*a*.33;
  const w = leafy ? .8 : size;
  const direction = Math.atan2(ey-y,ex-x);
  const nx = -sin(direction), ny = cos(direction);
  const wx = w*nx, wy = w*ny;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.quadraticCurveTo(cx-wx,cy-wy,ex,ey);
  ctx.quadraticCurveTo(cx+wx,cy+wy,x,y);
  ctx.fillStyle = indigo;
  ctx.fill();
  ctx.strokeStyle = indigo;
  ctx.lineWidth = .85;
  ctx.stroke();
  if (!leafy) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    // A second tapered cut, turned toward the light, gives the blade
    // a pale edge with no hard ends where the stem joins the bank.
    const edge = ear ? 0 : -.77*w;
    const cut = ear ? 1.5 : Math.min(w*.58,1.26);
    ctx.quadraticCurveTo(cx+(edge+cut)*nx, cy+(edge+cut)*ny, ex,ey);
    ctx.quadraticCurveTo(cx+(edge-cut)*nx, cy+(edge-cut)*ny, x,y);
    ctx.fillStyle = ear ? paper : '#d7cabb';
    ctx.fill();
  }
  for (const {u,tilt,size:l,phase:p} of buds) {
    const v = 1-u;
    const bx = v*v*x + 2*u*v*cx + u*u*ex;
    const by = v*v*y + 2*u*v*cy + u*u*ey;
    const tangent = Math.atan2(v*(cy-y)+u*(ey-cy),v*(cx-x)+u*(ex-cx));
    const turn = sin(4*t - u*2 + p) * (.6+.4*wind);
    const angle = tangent + tilt + (leafy ? .16 : .05)*turn;
    bud(ctx,bx,by,angle,l,l*(leafy ? .86+.13*turn : .42),ear,leafy ? .52+.18*turn : .21);
  }
}

function glints(rows, random) {
  const cuts = [];
  for (const [left,y,right] of rows) {
    const count = Math.ceil(2 + (right-left)/42);
    for (let i = 0; i < count; i++) {
      cuts.push({
        x:left+(right-left)*(i+.4)/count,
        y:y+random()*4-2, width:4+random()*11,
        speed:.46+random()*.65, offset:random()
      });
    }
  }
  return cuts;
}

function drawGlints(ctx, cuts, t, opacity) {
  for (const cut of cuts) {
    const u = (t*cut.speed+cut.offset)%1;
    const glow = sin(PI*u);
    const x = cut.x+(u-.5)*14, y = cut.y+u;
    const w = glow*cut.width;
    ctx.globalAlpha = opacity*glow*glow*.89;
    ctx.beginPath();
    ctx.moveTo(x-w,y);
    ctx.quadraticCurveTo(x,y-1.6,x+w,y);
    ctx.quadraticCurveTo(x,y+1.15,x-w,y);
    ctx.fill();
  }
}

function drawFalls(ctx, t, opacity) {
  // The near cascade fans right around the stone; the upper one drops left.
  for (const [x,y,w,dx,h] of stream) {
    for (let i = 0; i < 18; i++) {
      const f = (i*.618)%1;
      const u = (t*(1.55+.42*sin(i*7)) + i*.391)%1;
      const v = Math.min(1,u+.24);
      const origin = x + f*w + 1.5*sin(t*3+i);
      const top = y+4*f;
      ctx.globalAlpha = opacity*.8*sin(PI*u);
      ctx.lineWidth = .8+.32*(1+sin(i*7));
      ctx.beginPath();
      ctx.moveTo(origin+dx*u,top+h*u*u);
      ctx.lineTo(origin+dx*v,top+h*v*v);
      ctx.stroke();
      const splash = (u+.3)%1;
      ctx.globalAlpha = opacity*.78*sin(PI*splash);
      ctx.beginPath();
      ctx.arc(origin+dx+splash*8,top+h-17*splash*(1-splash),.95,0,2*PI);
      ctx.fill();
    }
  }
}

export function createGrove(scene) {
  if (scene !== 'pastures' && scene !== 'city') return () => {};
  const print = scene === 'pastures' ? meadow : hill;
  let seed = 712;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const branches = stems(print.twigs, true, random);
  const grass = stems(print.reeds, false, random);
  const cuts = glints(print.water, random);
  const bud = makeBud(print === meadow ? '#283c5e' : '#10264a');
  return function draw(ctx, t, wind, view) {
    ctx.save();
    const opacity = ctx.globalAlpha;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.globalAlpha = (print === meadow ? .86 : .94)*opacity;
    ctx.save();
    project(ctx,view,print === meadow ? .68 : .62);
    for (const stem of branches) drawStem(ctx,stem,bud,t,wind);
    ctx.restore();
    ctx.save();
    project(ctx,view,.95);
    ctx.globalAlpha = .77*opacity;
    for (const stem of grass) drawStem(ctx,stem,bud,t,wind);
    ctx.restore();
    project(ctx,view,.58);
    ctx.fillStyle = ctx.strokeStyle = '#fffbed';
    drawGlints(ctx, cuts, t, opacity);
    if (print === meadow) drawFalls(ctx, t, opacity);
    ctx.restore();
  };
}
