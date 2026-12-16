// Unproject the print onto its relief mesh. Use the original pinhole camera
// for texture coordinates and a second, moving camera for the viewer.
export const projection = `
uniform highp sampler2D rangeMap;
uniform vec3 eye;
uniform int scene;
uniform float relief;
const vec2 pivot = vec2(1090.,561.);
const float lens = 1500.;

float zone(vec2 p, vec2 lo, vec2 hi, float feather) {
  vec2 a = smoothstep(lo-vec2(feather),lo,p)*(1.-smoothstep(hi,hi+vec2(feather),p));
  return a.x*a.y;
}

// Each olive leaf is a curved two-sided strip. Turn it about the midrib
// as it loses height, accelerates downwind and passes in front of the tree.
vec4 fallingLeaf(vec2 uv, out vec3 world, out float opacity) {
  float id = float(gl_InstanceID);
  float seed = 4.81*id;
  float age = fract(t*(.078+.01*sin(seed))+id*.253);
  opacity = smoothstep(.02,.14,age)*(1.-smoothstep(.58,.77,age));
  float gust = sin(t*1.64+seed);
  float distance = 2810.-age*1520.+180.*sin(seed);
  vec2 root = scene==1 ? vec2(1220.+153.*sin(seed),165.) : vec2(1580.,320.+88.*sin(seed));
  vec3 center = vec3((root-pivot)*2810./lens,distance);
  center.x += 54.*gust - age*(scene==1 ? 820. : 1040.);
  center.y += 1400.*age + 23.*sin(t*2.3+seed);
  float angle = 1.24*gust-.47;
  float roll = t*(2.4+.5*sin(seed))+seed;
  vec3 axis = vec3(cos(angle),sin(angle),.26*sin(roll));
  vec3 side = vec3(-sin(angle)*cos(roll),cos(angle)*cos(roll),sin(roll));
  vec3 normal = normalize(cross(axis,side));
  float x = 2.*uv.x-1., y = 2.*uv.y-1.;
  float radius = 12.+3.5*cos(seed);
  world = center + radius*(axis*x + side*.275*y*(1.-x*x)
                           + normal*(.12*x*x+.06*abs(y)));
  vec3 camera = world-eye;
  vec2 screen = pivot + camera.xy*lens/camera.z;
  opacity *= smoothstep(735.,845.,screen.x);
  return vec4((screen/size*2.-1.)*vec2(1.,-1.)*camera.z,camera.z-1600.,camera.z);
}

vec4 projectPrint(vec2 p, vec2 moving, float raise) {
  // A gently bandlimited depth field keeps fine engraved silhouettes intact.
  vec2 uv = clamp(p/size,vec2(0.),vec2(1.));
  float d = textureLod(rangeMap,uv,1.65).r;
  float motion = max(smoothstep(704.,910.,p.x),smoothstep(570.,774.,p.y));
  // Keep the outer bank from stretching across the horizon during a dolly.
  motion *= .12+.88*smoothstep(0.,820.,p.x);
  float boat = 0.;
  if (scene == 0) {
    float deck = zone(p,vec2(899.,645.),vec2(1515.,801.),36.);
    float rig = zone(p,vec2(1006.,207.),vec2(1430.,657.),36.);
    float fisher = zone(p,vec2(932.,419.),vec2(1102.,630.),26.);
    boat = max(deck,max(rig,fisher))*smoothstep(.14,.43,d);
    boat *= 1.-smoothstep(769.,852.,p.y);
    d = mix(d,.71,boat*.91);
    // Independent pitch, heave and roll of a hull supported by the swell.
    float phase = t*.924;
    float roll = .012*sin(phase+.2) + .004*sin(t*1.66);
    float heave = 6.5*sin(phase-.9) + 2.6*sin(t*1.34);
    vec2 arm = p-vec2(1210.,753.);
    moving += boat * vec2(-arm.y*roll,arm.x*roll+heave);
    raise += boat*arm.x*.023*cos(phase);
  } else if (scene == 1) {
    // Move the crown in the same traveling gust as the close olive leaves.
    float canopy = zone(p,vec2(1040.,100.),vec2(1672.,274.),112.)*smoothstep(.20,.47,d);
    moving += canopy*vec2(3.3*sin(t*1.8-p.x*.009),2.2*cos(t*2.1-p.x*.015))*wind;
  }

  d = mix(.095,1.,d) * motion * relief;
  if (scene==0 && p.y>747.) d = mix(d,.77*relief,smoothstep(747.,847.,p.y));
  float distance = lens / max(d,.0001);
  vec3 world = vec3((moving-pivot)*(distance/lens), distance-raise);
  vec3 camera = world - eye;
  vec2 screen = pivot + camera.xy*(lens/camera.z);
  // A projective texture is linear in the reference view. Divide clip
  // coordinates by the original distance, preserving that interpolation.
  float w = camera.z / distance;
  return vec4((2.*screen/size-1.)*vec2(1.,-1.)*w,(1.-1600./camera.z)*w,w);
}
`;

// The local sky in the original plate covers its stationary birds. This is
// sampled in the material before projection, so masks follow the camera.
export const material = `
uniform int scene;
uniform float t;
uniform vec3 eye;
uniform vec3 sunDisc;
uniform vec2 viewport;
uniform float relief;

vec3 skyPatch(vec3 base, vec2 p, vec4 box, vec2 source) {
  vec2 local = p-box.xy;
  vec2 f = local/box.zw;
  if (any(lessThan(f,vec2(0.))) || any(greaterThan(f,vec2(1.)))) return base;
  vec2 edge = smoothstep(vec2(0.),vec2(.07),min(f,1.-f));
  return mix(base,textureLod(printMap,(source+local)/vec2(1672.,941.),0.).rgb,edge.x*edge.y);
}

vec3 illuminate(vec3 base, vec2 p) {
  if (p.x<700. && p.y<570.) return base;
  if (scene == 0 && p.x>1474.) {
    base = skyPatch(base,p,vec4(1474.,154.,96.,87.),vec2(1300.,62.));
    base = skyPatch(base,p,vec4(1485.,326.,76.,65.),vec2(1580.,321.));
  } else if (scene == 2 && p.y<300.) {
    base = skyPatch(base,p,vec4(1019.,247.,60.,50.),vec2(945.,246.));
    base = skyPatch(base,p,vec4(1087.,212.,55.,43.),vec2(988.,208.));
    base = skyPatch(base,p,vec4(1462.,276.,37.,23.),vec2(884.,260.));
  }
  // Gilt picks up a moving reflection as the viewing angle changes. Mask
  // by pigment so inked figures always occlude the sun.
  // The disc is a separate plane at sky depth. At occlusion boundaries,
  // recover its circular rim in that plane, outside the inked silhouettes.
  vec2 screen = gl_FragCoord.xy/viewport;
  screen = vec2(screen.x,1.-screen.y)*vec2(1672.,941.);
  vec2 sky = screen + (.095*relief)*(eye.xy-(screen-vec2(1090.,561.))*eye.z/1500.);
  vec2 ray = (sky-sunDisc.xy)/sunDisc.z;
  float r = length(ray);
  if (abs(r-1.)<.31 && (scene==0 || (scene==1 && ray.y<-.54))) {
    float pigment = smoothstep(.20,.33,base.r-base.b);
    float paper = smoothstep(.933,.99,base.r)*smoothstep(.75,.83,base.b);
    float rim = 1.-smoothstep(.995,1.005,r);
    vec2 uv = (vec2(177.,156.)+.75*(sky-sunDisc.xy))/vec2(1672.,941.);
    vec3 grain = textureLod(printMap,uv,0.).rgb;
    vec3 foil = vec3(.835,.63,.31)+(grain-vec3(.98,.92,.82))*1.7;
    base = mix(base,grain,pigment*(1.-rim));
    base = mix(base,foil,paper*rim);
  }
  float gold = smoothstep(.27,.52,base.r-base.b);
  float glint = dot(ray,vec2(.94,.34)) + .016*eye.x - 1.4*sin(t*.52-.6);
  float spec = exp(-glint*glint*12.);
  base += vec3(.092,.145,.16)*gold*spec;
  vec2 axis = vec2(-.48,.88);
  float crossRay = dot(ray,vec2(axis.y,-axis.x))+.12*sin(.4*t);
  float beam = exp(-crossRay*crossRay*1.6)*smoothstep(.0,1.,dot(ray,axis))
             * (1.-smoothstep(1.6,3.25,r));
  float phase = sin(24.*crossRay+.7*t)+.6*cos(11.*crossRay-.53*t);
  float light = (.8+.2*sin(t*.93)) * exp(-abs(r-1.)*3.8);
  return base + vec3(1.,.71,.28)*(.044*light+beam*(.033+.011*phase))
              * smoothstep(.12,.62,base.r);
}
`;
