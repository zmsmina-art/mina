// A dove faces along local +X with its spine up (+Y) and wings across Z.
// All birds share this mesh. Only the bone angles and camera change in flight.
const tau = 2 * Math.PI;
const {sin, cos} = Math;
const ease = n => {
  const a = Math.min(1, Math.max(0, n));
  return a * a * (3 - 2 * a);
};

function doveMesh(gl) {
  const vertices = [], indices = [];
  const parts = {};
  function part(name, make) {
    const start = indices.length;
    make();
    const count = indices.length - start;
    parts[name] = () => gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 2 * start);
  }
  function surface(rows, cols, material, sample) {
    for (let i = 0; i <= rows; ++i) {
      for (let j = 0; j <= cols; ++j) {
        const k = vertices.length / 9;
        const u = i / rows, v = j / cols * 2 - 1;
        const [x,y,z,nx=0,ny=0,nz=0] = sample(u,v,i);
        vertices.push(x,y,z, u,v,material, nx,ny,nz);
        if (i && j) {
          const a = k - cols - 1;
          indices.push(a-1, a, k, a-1, k, k-1);
        }
      }
    }
  }

  // Sections run from the rump to the forehead. The neck sits higher
  // than the breast, with a small overhang at the throat.
  const body = [
    [-17, .4, .3, .3], [-14, .3, 2.5, 3.4], [-9, 0, 4.9, 5.5],
    [-2, -.4, 6, 6.7], [4, -.35, 7.1, 6.7], [9, 0, 6.7, 5.8],
    [12, 1.1, 5.3, 4.7], [14, 2.7, 4.5, 4], [16, 4.1, 4.3, 4.2],
    [18, 4.6, 4.3, 4.3], [19.8, 4.6, 3.95, 3.9], [21.6, 4.5, 2.8, 3],
    [22.4, 4.3, 1.5, 1.7], [22.8, 4.3, .1, .1],
  ];
  const torsoStart = indices.length;
  part('body', () => {
    surface(body.length-1, 32, 0, (u,v,i) => {
      const [x,y,h,w] = body[i];
      const next = body[Math.min(body.length-1,i+1)];
      const prev = body[Math.max(0,i-1)];
      const [dx,dy,dh,dw] = next.map((value,j) => value-prev[j]);
      const c = cos(v*Math.PI), s = sin(v*Math.PI);
      // Tangents along and around the torso give a smooth breast normal.
      const ny = w*c, nz = h*s, nx = -(ny*(dy+c*dh) + nz*s*dw)/dx;
      return [x, y+h*c, w*s, nx, ny, nz];
    });
    surface(2, 10, 4, (u,v) => [21.7+5.4*u, 4.3-1.45*u+(1-u)*1.18*cos(v*Math.PI), (1-u)*1.21*sin(v*Math.PI)]);
  });

  // A second draw order hides the bill behind the crown on the far pass.
  part('back', () => {
    for (let i = indices.length-3; i >= torsoStart; i -= 3) {
      indices.push(indices[i],indices[i+1],indices[i+2]);
    }
  });

  // Rounded vanes overlap along their shafts. Each primary leaves the
  // hand at a different angle, with the longest pair at the leading edge.
  function quill(root, tip, radius, material) {
    const [x,y,z] = root, dx = tip[0]-x, dz = tip[2]-z;
    const length = Math.hypot(dx,dz);
    surface(11, 2, material, (t,v) => {
      const u = t*(1 - .036*v*v*t**9);
      const w = radius * v * (.79 + .4 * sin(u*Math.PI) - .21 * u**9) / length;
      return [x + u*dx + dz*w, y + u*(tip[1]-y) + sin(Math.PI*u)*.65 - .28*v*v, z + u*dz - dx*w];
    });
  }
  part('tail', () => {
    for (let i = -5.5; i <= 5.5; i++) {
      quill([-10,0,i*.7], [-33+i*i*.19,-5.4+i*i*.05,2*i], 1.72, 1);
    }
  });
  const tips = [[8,57],[4.8,59],[1.4,58],[-2.2,55],[-5.9,51],[-9,47],[-11.8,43],[-14,39],[-15.2,35],[-16,31]];
  for (const side of [-1,1]) {
    part(side, () => {
      for (let i = 0; i < 9; i++) {
        const span = 4 + 3.1*i;
        quill([.5,3,side*span], [-11-5.4*sin(i*.21),-.2,side*span], 2.55, 2);
      }
      tips.forEach(([x,z],i) => {
        quill([8.7-i*1.47,3.4,side*(31-i*.63)], [x,-1.8,side*z], 2.7, 2);
      });
      // A cambered band of shorter overlapping coverts over the wrist.
      surface(22, 6, 3, (u,v) => {
        const span = 2.4 + 39*u;
        const chord = 14 + 4*sin(Math.PI*u) - 13*u**5;
        const leading = 5.3 - 2.3*sin(tau*u) + 3.7*u;
        const s = (1-v)*.5;
        return [leading-chord*s, 3.2+2.6*sin(Math.PI*s)-1.8*s-1.5*u**4, side*span];
      });
    });
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  for (const i of [0,1,2]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);
  }
  return {vao,parts};
}

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 local;
layout(location=1) in vec3 data;
layout(location=2) in vec3 normal;
uniform mat3 attitude;
uniform vec3 origin;
uniform vec4 joints;
uniform vec2 steer;
out vec3 bodyNormal;
out vec3 model;
out vec3 position;
out vec3 detail;
const float lens = 940.;
vec2 bone(float angle) { return vec2(cos(angle),sin(angle)); }
void main() {
  vec3 p = local;
  if (data.z == 2. || data.z == 3.) {
    // Lead with the upper arm. The hand folds aft on recovery, with a
    // delayed pitch that unfurls the primaries on the next power stroke.
    float span = max(0.,abs(p.z)-3.);
    float sweep = joints.w * .7;
    float hand = max(0.,span-26.);
    vec2 tip = min(span,13.) * bone(joints.x)
             + clamp(span-13.,0.,13.) * bone(joints.y)
             + hand * cos(sweep) * bone(joints.z);
    p.z = sign(p.z)*(3.+tip.x);
    p.x -= hand*sin(sweep) + min(span,12.)*.21*joints.w;
    p.y += tip.y + steer.y*min(p.x,0.)*.18;
  } else if (data.z == 1.) {
    p.z *= 1. + .34*steer.x*data.x;
    p.y -= steer.y*data.x*2.2;
  }
  bodyNormal = attitude*normal;
  model = local;
  detail = data;
  position = attitude*p;
  float distanceToEye = origin.z-position.z;
  vec2 projected = (origin.xy-vec2(836.,470.5))*distanceToEye + vec2(1.,-1.)*position.xy*lens;
  gl_Position = vec4(projected/vec2(836.,-470.5),0.,distanceToEye);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 bodyNormal;
in vec3 model;
in vec3 position;
in vec3 detail;
uniform float density;
out vec4 color;

float hatch(float phase) {
  float footprint = fwidth(phase);
  return .5 + .5*cos(phase)*(1.-smoothstep(1.,5.,footprint));
}
void main() {
  vec3 n = normalize(cross(dFdx(position),dFdy(position)));
  vec3 sun = normalize(vec3(-.55,.82,.29));
  float lit = dot(n,sun);
  float u = detail.x, v = detail.y;
  float tone = .8;
  float alpha = 1.;
  if (detail.z < .5) {
    if (!gl_FrontFacing) discard;
    // Let the paper show through the crown and cut curved strokes into
    // the shadow beneath the breast. The eye has a tiny reserved glint.
    n = normalize(bodyNormal);
    float shade = smoothstep(-.69,.58,dot(n,sun));
    float strokes = hatch(5.3*model.y-.085*model.x*model.x+.24*model.x);
    float breast = 1.-smoothstep(1.,5.,model.y);
    tone = .31 + .72*shade + .16*breast*(strokes-.5);
    tone *= .21+.79*smoothstep(.04,.56,n.z);
    vec2 eye = model.xy-vec2(19.1,5.04);
    float r = length(eye);
    float aa = min(1.,fwidth(r));
    float pupil = 1.-smoothstep(.65-aa*.42,1.25+aa*.42,r);
    tone = mix(tone,.04+.8*(1.-smoothstep(.0,.46,length(eye-vec2(.27,.3)))),pupil);
  } else if (detail.z > 3.5) {
    tone = .12;
  } else if (detail.z > 2.5) {
    float edge = 1.-abs(v);
    float grain = hatch(abs(model.z)*3.29 + v*2.2);
    float barbs = hatch(20.*v+3.*sin(6.*u));
    float shaft = smoothstep(.12,.77,v)*(1.-smoothstep(.74,1.,v));
    tone = .48 + .16*lit + .31*shaft + .095*barbs;
    tone += .20*grain*(1.-smoothstep(-.9,.24,v));
    tone -= .16*exp(-18.*(v+.19)*(v+.19));
    tone *= .35+.65*smoothstep(.0,.18,edge);
    alpha = smoothstep(.0, min(.64,fwidth(v)),edge);
  } else {
    float edge = 1.-abs(v);
    float width = min(.66,fwidth(v));
    float pen = smoothstep(.14-width*.5,.33+width*.5,edge);
    float vane = hatch(61.*u - 5.*abs(v));
    tone = (.46+.47*u+.13*lit+.16*(vane-.5))*(.33+.67*pen);
    tone -= .24*(1.-smoothstep(0.,.22+width,abs(v)));
    tone *= .52 + .48*smoothstep(0.,.06,1.-u);
    alpha = smoothstep(.0,width*.66,edge);
  }
  vec3 pigment = mix(vec3(.085,.168,.32),vec3(1.,.963,.887),clamp(tone,.0,1.));
  color = vec4(pigment,1.) * (alpha*density);
}`;

// The sun, mast and city set the limits of these arcs. Use the tangent
// for pitch and heading. Depth reaches its minimum on the near pass.
const east = a => Math.max(0,cos(a));
const west = a => Math.max(0,-cos(a));
const orbits = {
  calling: [
    [.57,.252,1238,338,.78,a=>182+82*west(a)**2+58*east(a)**4],
    [.165,.252,1215,308,.55,a=>179+200*east(a)**5+24*west(a)**2],
  ],
  city: [
    [4.21,.213,1192,297,.68,a=>218+91*west(a)**2+54*east(a)**2-46*sin(a)],
    [4.46,.213,1192,297,.56,a=>197+49*west(a)**2+16*east(a)**2-28*sin(a)],
    [6.2,.213,1241,240,.28,a=>156+132*east(a)**4+10*sin(a)],
  ],
};

function pose(scene,t,i) {
  if (scene === 'pastures') {
    const p = (t%26 - 1.6 - i*.98)/9;
    if (p<=0 || p>=1) return;
    return {
      x:839+p*307, y:411-p*160-sin(p*Math.PI)*34+i*11,
      yaw:-.86+p*.32, climb:.28+.15*cos(p*Math.PI), bank:.23*sin(t+i),
      scale:.29-.12*p, alpha:ease(p*6)*ease((1-p)*5),
    };
  }
  const [start,speed,cx,radius,size,height] = orbits[scene][i];
  const a = start + speed*t;
  const slope = (height(a+.01)-height(a-.01))/(.02*radius);
  return {
    x:cx+radius*cos(a), y:height(a)+3*sin(.7*t+start),
    yaw:a+Math.PI/2+.26*cos(a)**9, climb:.09-.69*Math.atan(slope),
    bank:-.32-.14*sin(a)-.19*sin(t*.94+i),
    scale:size/(1-.22*sin(a)-.1*cos(a)), alpha:1,
  };
}

// Shared context. The caller supplies a full viewport, premultiplied
// blending, depth and culling off, and binds its next VAO and program.
export function createDoves(gl) {
  const program = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    const reason = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error('Dove shader: '+reason);
  }
  const names = ['origin','attitude','joints','steer','density'];
  const uniform = Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
  const {vao,parts} = doveMesh(gl);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER,null);
  const attitude = new Float32Array(9);

  function drawBird(bird,t,i,view) {
    const {x,y,yaw,climb,bank,scale,alpha} = bird;
    // Short runs of powered strokes alternate with soaring. Feather pitch
    // trails the arm and the chest rises as the wings push down.
    const power = ease((cos(t*(1.59+i*.062)+i*.81)+.27)*1.44);
    const beat = tau*(2.06+i*.11)*t - .48+i*.42 + .21*sin(3*t);
    const lift = power*cos(beat);
    const glide = (1-power)*(.12*sin(3.3*t+i)+.07*cos(1.3*t-i));
    gl.uniform4f(uniform.joints,
      .21 + .91*lift+glide,
      .26 + .91*power*cos(beat-.33)+glide*1.2,
      .06 + 1.07*power*cos(beat-.7)+glide*.8,
      Math.max(0,-sin(beat))*power);
    gl.uniform2f(uniform.steer,Math.abs(bank),lift);
    const c = cos(yaw), s = sin(yaw), p = sin(climb), q = cos(climb);
    const r = cos(bank), b = sin(bank);
    attitude.set([
      c*q, p, s*q,
      -c*p*r+s*b, q*r, -s*p*r-c*b,
      -s*r-c*p*b, q*b, c*r-s*p*b,
    ]);
    gl.uniformMatrix3fv(uniform.attitude,false,attitude);
    // The orbit is composed at mid-distance in the print camera.
    const zoom = 1/(1-view.z*.5/1500);
    gl.uniform3f(uniform.origin,
      1090+(x-1090-view.x*.5)*zoom,
      561+(y-561-view.y*.5+lift*scale*1.6)*zoom,
      940/(scale*zoom));
    gl.uniform1f(uniform.density,alpha*Math.min(1,.81+.22*scale));

    // Draw from back to front even as the bird turns through the lens.
    const near = attitude[8] > 0 ? 1 : -1;
    parts[-near]();
    if (attitude[2]>0) {
      parts.tail();
      parts.body();
    } else {
      parts.back();
      parts.tail();
    }
    parts[near]();
  }

  return (scene,time,view={x:0,y:0,z:0}) => {
    const count = scene === 'pastures' ? 2 : orbits[scene]?.length;
    if (!count) return;
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    for (let i = count-1; i >= 0; i--) {
      const bird = pose(scene,time,i);
      if (bird) drawBird(bird,time,i,view);
    }
  };
}
