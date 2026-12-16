import { projection, material } from './relief.js';
import { createDoves } from './doves.js';

// A depth mesh carries the original ink. The sail and waves have independent
// geometry but share the camera, wind and lighting of the landscape.
const width = 1672;
const tau = 2 * Math.PI;
const clamp = n => Math.max(0, Math.min(1, n));
function smooth(n) {
  const a = clamp(n);
  return a * a * (3 - 2 * a);
}

// Cubic interpolation through measured points along the yardarm and hems.
function curve(values, t) {
  const u = clamp(t) * (values.length - 1);
  const i = Math.floor(u), f = u - i;
  const a = values[Math.max(0, i-1)], b = values[i];
  const c = values[i+1] ?? b, d = values[i+2] ?? c;
  return b + .5*f*(c-a + f*(2*a-5*b+4*c-d + f*(3*(b-c)+d-a)));
}

function sailPoint(u,v) {
  // A Coons patch. The side ropes are taut. The belly and the loose
  // trailing edge between the two tie points are free to take the wind.
  const top = curve([384,343,310,283,268,258,250,243,238],u);
  const bottom = curve([525,516,515,517,526,542,561,581,604],u);
  const left = curve([1016,1007,1002,1000,1015,1040,1060,1097,1114],v);
  const right = curve([1428,1399,1378,1362,1349,1339,1331,1326,1322,1320,1320,1324,1332,1343,1356,1374,1394],v);
  const x = left*(1-u) + right*u;
  const y = top*(1-v) + bottom*v;
  const free = smooth((419+(x-1000)*.74-y)/29) * smooth((x-1000)/38);
  return [x,y,u,v,free];
}

// Limit the sea to the line of the surf, including the hollow under the net.
const shoals = {
  calling: [[0,739],[401,739],[417,771],[453,802],[565,829],[653,843],[776,821],[862,777],
    [910,763],[1033,747],[1125,781],[1242,794],[1340,794],[1482,767],[1517,761],[1559,737],[1672,737]],
  city: [[276,858],[465,822],[630,819],[793,846],[920,853],[1030,853],[1184,879],[1260,890],[1420,923]],
};
function waterPoint(u,v,city) {
  const x = -44 + (width+88)*u;
  const y = 735 + 241*v;
  const shore = city ? shoals.city : shoals.calling;
  const i = shore.findIndex(point => point[0] > x);
  const [x0,y0] = shore[Math.max(0,i-1)];
  const [x1,y1] = shore[i<1 ? 1 : i];
  const edge = y0 + (y1-y0)*clamp((x-x0)/(x1-x0));
  let weight = smooth((y-edge)/(city?30:43));
  if (!city) weight *= .38+.62*smooth((y-742)/126);
  if (city) weight *= smooth((x-312-(y-847)*1.8)/104) * smooth((1340-x)/117) * .62;
  return [x,y,u,v,weight];
}

// Three gravity waves of different wavelength and bearing. Time is in seconds.
// The same dispersion and projection drive both the water and the foam.
const waves = [
  [430, .92, -.392, 8.4, .77, 1.6],
  [257, .71, .704, 4.5, .69, 3.2],
  [118, .99, .141, 1.7, .58, .5],
].map(([length,dx,dz,a,q,phase]) => {
  const k = tau/length;
  return [dx,dz,k,a,Math.sqrt(185*k),q,phase];
});
const horizon=300, eye=535, focal=680;
const field = new Float32Array(waves.flat());
export function crest(x,y,t) {
  const distance = eye*focal/(y-horizon);
  const across = (x-width*.5)*distance/focal;
  let X=across, Y=eye, Z=distance;
  for (const [dx,dz,k,a,speed,q,phase] of waves) {
    const angle = k*(dx*across + dz*distance) + speed*t + phase;
    X -= dx*q*a*Math.cos(angle);
    Z -= dz*q*a*Math.cos(angle);
    Y -= a*Math.sin(angle);
  }
  const w = waterPoint((x+44)/(width+88),(y-735)/241,false)[4];
  return [x + w*(width*.5 + X*focal/Z - x), y + w*(horizon + Y*focal/Z - y)];
}

const vertex = `#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec2 paper;
layout(location=1) in vec2 uv;
layout(location=2) in float mobility;
uniform int part;
uniform float wave[21];
uniform float t;
uniform float wind;
const vec2 size = vec2(1672.,941.);
const vec2 center = size/2.;
out vec2 ink;
out vec3 surface;
out vec3 rest;
out float strength;
out float hemDistance;
${projection}

void main() {
  vec2 screen;
  float depth;
  ink = paper/size;
  hemDistance = 1. - uv.x;
  if (part == 3) {
    ink = uv;
    rest = vec3(0.);
    gl_Position = fallingLeaf(uv,surface,strength);
    return;
  }
  if (part == 0) {
    surface = rest = vec3(0.);
    strength = 0.;
    gl_Position = projectPrint(paper,paper,0.);
    return;
  }
  float raise = 0.;
  if (part == 2) {
    float u=uv.x, v=uv.y;
    float hem = sin(3.141593*v);
    float body = sin(3.141593*u);
    // A curved sheet at rest, with depth towards the viewer.
    float belly = hem*(35.+90.*body);
    const float camera = 1840.;
    rest = vec3((paper-center)*(1.-belly/camera), belly);
    float gust = .58*sin(t*1.34+2.8*u-1.5*v) + .42*sin(t*2.05+5.2*u+v);
    float tension = mobility*hem;
    // A pressure pulse travels toward the free edge. Shorter folds
    // lag and lose amplitude at the stretched corners.
    float fold = sin(28.*u-3.*v+3.7*t+.6*gust);
    float ripple = sin(43.*u + 6.*v + 4.9*t);
    float load = (wind-.5)*2.+gust*.48;
    float dz = body*(34.*load + 4.1*fold + 1.6*ripple);
    float dx = body*(-12.*load + 2.2*fold) + pow(u,4.)*(6. + 5.*gust);
    float dy = body*(4.*gust+1.5*ripple+.8*fold);
    surface = rest + tension*vec3(dx,dy,dz);
    depth = camera - surface.z;
    screen = center + surface.xy*camera/depth;
    strength = tension;
    raise = tension * surface.z;
  } else {
    // Project from the camera ray onto a receding horizontal sea plane.
    float distance = ${eye}.*${focal}./(paper.y-${horizon}.);
    rest = vec3((paper.x-836.)*distance/${focal}.,${eye}.,distance);
    surface = rest;
    for (int i=0; i<21; i+=7) {
      vec2 bearing=vec2(wave[i],wave[i+1]);
      float angle=wave[i+2]*dot(bearing,rest.xz)+wave[i+4]*t+wave[i+6];
      float h=wave[i+3]*mobility;
      surface.xz -= bearing*wave[i+5]*h*cos(angle);
      surface.y -= h*sin(angle);
    }
    depth = surface.z;
    screen = vec2(836.,${horizon}.)+surface.xy*${focal}./depth;
    strength = mobility;
  }
  gl_Position = projectPrint(paper,screen,raise) * depth;
}`;

const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D printMap;
uniform int part;
in vec2 ink;
in vec3 surface;
in vec3 rest;
in float strength;
in float hemDistance;
out vec4 color;
${material}
void main(){
  if (part == 3) {
    vec3 normal = normalize(cross(dFdx(surface),dFdy(surface)));
    float light = dot(normal,normalize(vec3(-.6,-.74,.4)));
    float midrib = 1.-smoothstep(.015,.09,abs(ink.y-.5));
    vec3 pigment = mix(vec3(.07,.15,.27),vec3(.66,.69,.69),.5+.47*light);
    pigment += (midrib*.28+pow(max(0.,light),6.)*.65)*vec3(1.,.88,.64);
    color = vec4(pigment,1.)*strength;
    return;
  }
  vec3 base = texture(printMap,ink,-.38).rgb;
  if (part == 0) {
    color = vec4(illuminate(base,ink*vec2(1672.,941.)),1.);
    return;
  }
  bool cloth = part == 2;
  vec3 normal = normalize(cross(dFdx(surface),dFdy(surface)));
  vec3 original = normalize(cross(dFdx(rest),dFdy(rest)));
  vec3 sun = normalize(vec3(-.6,-.72,.33));
  float delta = dot(normal-original,sun);
  // Only add the change in illumination so the plate keeps its hatching.
  float light = clamp(delta,-.6,.6)*strength;
  vec3 lit = base + vec3(1.,.94,.84)*light*(cloth ? .24 : .19);
  if (!cloth) {
    float foam = smoothstep(.53,.94,base.r);
    lit += vec3(1.,.92,.76)*foam*strength*clamp((rest.y-surface.y)*.009,-.05,.1);
    // Warm, broken reflections on the faces of the waves facing the sun.
    vec3 halfVector = normalize(vec3(.22,-.27,-.55)-normalize(surface));
    float flash = pow(abs(dot(normal,halfVector)),28.);
    lit += vec3(.58,.39,.18) * flash * strength * smoothstep(.11,.45,base.r);
  }
  // Blend the moving right hem into the print over one screen pixel.
  // This keeps the curve smooth without multisampling the entire canvas.
  float coverage = cloth ? smoothstep(0., fwidth(hemDistance)*1.3, hemDistance) : smoothstep(0.,.19,strength);
  color=vec4(lit*coverage,coverage);
}`;

function grid(gl,nx,ny,point) {
  const vertices = [], indices = [];
  for (let j=0;j<=ny;j++) {
    for (let i=0;i<=nx;i++) {
      vertices.push(...point(i/nx,j/ny));
      if (j && i) {
        const b=j*(nx+1)+i, a=b-nx-1;
        indices.push(a-1,a,b, a-1,b,b-1);
      }
    }
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  [2,2,1].forEach((size,i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,20,8*i);
  });
  return (copies=1) => {
    gl.bindVertexArray(vao);
    if (copies>1) gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,copies);
    else gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
}

const prints = {
  calling: { id:0, sun:[1335,310,144] },
  pastures: { id:1, sun:[1278,371,132] },
  city: { id:2, sun:[1295,332,158] },
};

function texture(gl,unit) {
  const map=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+unit);
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D,axis,gl.MIRRORED_REPEAT);
  }
  return image => {
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,map);
    if (image) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    gl.generateMipmap(gl.TEXTURE_2D);
  };
}

export function createSurfaces(canvas) {
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,depth:true,powerPreference:'low-power'});
  if (!gl) return null;
  const pipeline=gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(pipeline,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(pipeline);
  if (!gl.getProgramParameter(pipeline,gl.LINK_STATUS)) {
    console.warn('Landscape unavailable',gl.getProgramInfoLog(pipeline),
      ...gl.getAttachedShaders(pipeline).map(shader=>gl.getShaderInfoLog(shader)));
    return null;
  }
  gl.useProgram(pipeline);
  const names=['t','wind','part','wave','scene','eye','rangeMap','relief','sunDisc','viewport'];
  const loc=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(pipeline,n)]));
  gl.uniform1fv(loc.wave,field);
  gl.uniform1i(loc.rangeMap,1);
  const paper=texture(gl,0), height=texture(gl,1);
  height(null);
  const hills=grid(gl,328,185,(u,v)=>[1672*u,941*v,u,v,0]);
  const sail=grid(gl,104,52,sailPoint);
  const leaves=grid(gl,12,2,(u,v)=>[0,0,u,v,0]);
  const water={};
  const birds=createDoves(gl);
  const maps = {};
  let current, previous, loaded;
  return (name,image,t,wind,view) => {
    const source=image.currentSrc || image.src;
    gl.useProgram(pipeline);
    if (source !== current && image.naturalWidth) {
      paper(image);
      current=source;
    }
    if (name !== previous) {
      previous=name;
      loaded=null;
      if (!maps[name]) {
        const map = new Image();
        map.src='/folio/depth/'+name+'.png';
        maps[name]=map;
      }
      if (name!=='pastures') water[name] ??= grid(gl,232,76,(u,v) => waterPoint(u,v,name==='city'));
    }
    // Never block the first paint or the controls on a depth download.
    if (loaded===null && maps[name].naturalWidth) {
      height(maps[name]);
      loaded=t;
    }
    const amount = loaded===null ? 0 : smooth((t-loaded)/.85);
    const scene = prints[name];
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(loc.viewport,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc.t,t);
    gl.uniform1f(loc.wind,wind);
    gl.uniform1i(loc.scene,scene.id);
    gl.uniform3fv(loc.sunDisc,scene.sun);
    gl.uniform3f(loc.eye,view.x,view.y,view.z);
    gl.uniform1f(loc.relief,amount);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.uniform1i(loc.part,0);
    hills();

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if (water[name]) {
      gl.uniform1i(loc.part,1);
      water[name]();
    }
    if (name==='calling') {
      gl.uniform1i(loc.part,2);
      sail();
    } else {
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(loc.part,3);
      leaves(4);
      gl.disable(gl.DEPTH_TEST);
    }
    birds(name,t,view);
    return amount;
  };
}

// Low-power path for browsers without WebGL. Draw the changing light on
// folds and crest lines as individual pen strokes on the still print.
export function drawStrokes(ctx,scene,t,wind) {
  ctx.save();
  ctx.lineCap='round';
  if (scene==='calling') {
    for (let stroke=1; stroke<=32; stroke++) {
      const u=stroke/32;
      ctx.beginPath();
      const ripple=Math.sin(27*u+3.1*t);
      const edge=stroke===32;
      for(let i=0;i<=30;i++) {
        const v=i/30;
        const [x,y,,,free]=sailPoint(u,v);
        const p=free*Math.sin(v*Math.PI);
        const lift=edge ? 2+wind*6 : (wind-.5)*14 + 3*Math.sin(4*v+stroke*.22+t*2);
        ctx.lineTo(x+lift*p,y);
      }
      ctx.strokeStyle=edge?'#273b5c':(ripple>0?'#fffaf1':'#203858');
      ctx.globalAlpha = edge ? .64 : .08*Math.abs(ripple);
      ctx.lineWidth=edge?1.4:2+(stroke%4)*2;
      ctx.stroke();
    }
  }
  for (let i=0;i<54;i++) {
    const phase = (t*.34+i*.131)%1;
    const x = (i*971)%width-80*phase;
    const y = 769+(i*67)%175;
    const w = waterPoint((x+44)/(width+88),(y-735)/241,scene==='city')[4];
    if (w<.2) continue;
    ctx.strokeStyle='#fff8e4';
    ctx.globalAlpha=.68*w*Math.sin(Math.PI*phase);
    ctx.lineWidth=1+i%3*.38;
    ctx.beginPath();
    for (let j=0;j<9;j++) ctx.lineTo(...crest(x+4*j,y+1.5*Math.cos(j*.8+i),t));
    ctx.stroke();
  }
  ctx.restore();
}
