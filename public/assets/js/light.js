// The body of light. One particle field, drawn with plain WebGL2, that takes the
// shape of whatever part of the page you are reading. Move through it and it
// scatters; leave it alone and it mends itself.
//
// Put <div data-form="heart"></div> anywhere: the field forms that shape inside the box.
// data-form="scatter" lets it drift apart. data-fx="beat|sweep|flame" adds a life sign.
// The page can also steer it through "state" (see site.js):
//   state.flow = { from, to, t }   the field pours from one box into another, t is 0..1
//   state.act  = { box, id, go }   the form does what the real organ does, go is 0..1

const SIM_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 iPos; layout(location=1) in vec3 iVel;
layout(location=2) in vec3 aP; layout(location=3) in vec3 bP; layout(location=4) in vec4 seed; layout(location=5) in vec4 bN;
uniform float uT, uDt, uMorph, uScatter, uAspect, uSnap, uBurst, uScale, uScaleA, uFlow; uniform mat3 uRot; uniform vec3 uOff, uOffA; uniform vec2 uArc; uniform vec4 uPtr; uniform vec2 uPv;
uniform int uAct; uniform float uGo, uAmp, uPress, uTrail, uRate, uWide; uniform vec3 uPath[32];
out vec3 oPos; out vec3 oVel;
vec2 turn(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(v.x*c - v.y*s, v.x*s + v.y*c); }
// what each form does in its own story; p is in form space, -1..1. go = 0 is always the untouched form
vec3 act(vec3 p, float k){
  vec3 o = p; float g = uGo;
  if (uAct == 2) {                                   // bone: breaks, is held, knits
    float b = smoothstep(.04, .2, g) * (1. - smoothstep(.48, .9, g)); vec2 ax = vec2(-.408, .913);
    float s = dot(p.xy, ax) + .035 * sin(p.x * 46.) + .02 * sin(p.z * 60.);
    if (s > 0.) { o.xy = turn(p.xy, -.42 * b) + ax * .13 * b + vec2(.07, 0.) * b; } else o.xy = turn(p.xy, .06 * b);
  } else if (uAct == 3) {                            // needle: closes the wound behind it
    float front = mix(-1.15, 1.15, g), low = 1. - smoothstep(-.72, -.64, p.y);
    if (low > .5) { if (k > 1.5 && k < 2.5) o.y += (seed.y < .5 ? -1. : 1.) * .13 * smoothstep(-.1, .3, p.x - front) * (1. - p.x * p.x * .8); }
    else o.x += mix(-.3, .3, g) * smoothstep(-.7, -.2, p.y);
  } else if (uAct == 4) {                            // baby: grows inside its ring of light
    float ring = smoothstep(.88, .95, length(p.xy)); float s = mix(.2, 1., smoothstep(0., .95, g));
    o = mix(p * s, p * (1. + .012 * sin(uT * 1.6)), ring); o.xy += (1. - ring) * .02 * vec2(sin(uT * .8), cos(uT * .6));
  } else if (uAct == 5) {                            // bear: waves, and wriggles when tickled
    float arm = smoothstep(.38, .47, p.x) * step(-.6, p.y) * (1. - smoothstep(.0, .14, p.y)); vec2 sh = vec2(.37, -.05);
    float a = smoothstep(.12, .5, g) * (1.75 + .32 * sin(uT * 7.)); o.xy = mix(p.xy, sh + turn(p.xy - sh, a), arm);
    float head = smoothstep(-.02, .12, p.y) * (1. - arm); o.xy = mix(o.xy, turn(o.xy, .1 * sin(uT * 1.7) * g), head);
    o.xy = turn(o.xy, uPress * .13 * sin(uT * 15.)); o.y += uPress * .07 * abs(sin(uT * 11.)); o.y *= 1. + uPress * .035 * sin(uT * 22.);
  } else if (uAct == 8) {                            // stomach: a slow squeeze travels along it
    vec2 c = vec2(-.02, .12), q = p.xy - c; float an = atan(q.x, q.y), r = length(q);
    float w = exp(-pow(sin((an - uT * .95) * .5), 2.) * 16.) * smoothstep(-.9, -.6, -abs(p.y)); float e = smoothstep(0., .15, g);
    o.xy = c + q / max(r, .01) * mix(r, .46, .42 * w * e); o.z *= 1. - .4 * w * e;
  } else if (uAct == 9) {                            // pulse: unsteady, then steady
    float e = smoothstep(0., .14, g) * (1. - smoothstep(.35, .85, g));
    o.y = p.y * (1. - .55 * e) + e * .3 * sin(p.x * 15. + uT * 8.) * sin(p.x * 4.3 - uT * 3.1) * (1. - p.x * p.x);
  } else if (uAct == 10) {                           // flask: fills
    if (k > 1.5 && k < 2.5) o.y = -.9 + (p.y + .9) * mix(.12, 1.45, smoothstep(.05, .8, g)), o.xz *= mix(1., .9, smoothstep(.5, .8, g) * smoothstep(-.5, .1, o.y));
  } else if (uAct == 11) {                           // sugar: rises, then settles
    float e = smoothstep(.02, .22, g) * (1. - smoothstep(.45, .92, g));
    if (k > .5 && k < 1.5) { vec2 c = vec2(0., -.32); o.xy = c + turn((p.xy - c) * (1. + .5 * e), uT * .5 * e); }
    o += e * .05 * sin(uT * vec3(9., 11., 10.) + seed.yzw * 60.);
  }
  return mix(p, o, uAmp);
}
vec3 along(int w, float x){ x *= 7.; int i = min(int(x), 6); float f = x - float(i); return mix(uPath[w*8+i], uPath[w*8+i+1], f); }
void main(){
  float t = clamp(mix(uMorph * 1.7 - seed.x * .7, uMorph * 2.5 - seed.x * 1.5, uFlow), 0., 1.); t = t*t*(3.-2.*t);
  float rope = sin(3.1416 * t);                      // pouring: the form narrows to a strand and opens again
  vec3 loc = mix(aP * 2. * uScaleA, act(bP * 2., bN.w) * uScale, t); bool fresh = false;
  if (uTrail > 0. && seed.x < uTrail) {       // some of the light travels through the form instead of sitting on it
    float x = fract(uT * uRate + seed.y); vec3 q = along(int(seed.z * 3.999), x) + (fract(seed.yzw * 57.) - .5) * uWide * (1. - .7 * x); loc = q * uScale; fresh = x < uRate * uDt * 1.5;
  }
  vec3 form = uRot * loc * (1. - .82 * rope * uFlow) + mix(uOffA, uOff, t);
  form += (seed.yzw - .5) * rope * 1.4 * uScale * (1. - uFlow);
  float tw = t * 8. + seed.y * 6.283 + uT * .8; form += uFlow * rope * (vec3(uArc, .25) + (.05 + .07 * seed.w) * vec3(cos(tw), sin(tw), cos(tw * .7)));
  vec3 drift = vec3((seed.y - .5) * 2.3 * uAspect, (seed.z - .5) * 2.4, (seed.w - .5) * 1.2);
  drift += .07 * vec3(sin(uT*.21 + seed.x*40.), cos(uT*.17 + seed.y*40.), sin(uT*.13 + seed.z*40.));
  float s = clamp(uScatter * 1.5 - seed.w * .5, 0., 1.); s = s*s*(3.-2.*s);
  vec3 goal = mix(form, drift, s);
  if (uSnap > .5 || fresh) { oPos = goal; oVel = vec3(0.); gl_Position = vec4(2.); return; }
  vec3 d = goal - iPos; float far = length(d);
  float k = (15. + 26. * seed.y) * (seed.x < uTrail ? 1.6 : mix(.16, 1., exp(-far * 2.6)));      // the further it was thrown, the slower it heals
  vec3 acc = d * k - iVel * (5.2 + 3.2 * seed.z);
  vec2 q = iPos.xy - uPtr.xy; float r = length(q) + 1e-4; float f = exp(-r*r / (uPtr.w*uPtr.w));
  vec2 n = q / r;
  acc.xy += f * uPtr.z * (n * 15. + vec2(-n.y, n.x) * 6. * (seed.x - .3)) * (.5 + seed.w);
  acc.xy += f * uPv * 13. * (.35 + seed.z);
  acc.z  += f * uPtr.z * 16. * (seed.y - .4);
  acc += uBurst * normalize(vec3(n, (seed.w - .5) * 2.)) * (90. * exp(-r * 1.6)) * (.4 + seed.y);
  vec3 v = iVel + acc * uDt; float sp = length(v); if (sp > 7.) v *= 7. / sp;
  oVel = v; oPos = iPos + v * uDt; gl_Position = vec4(2.);
}`;
const SIM_FS = `#version 300 es
precision lowp float; out vec4 c; void main(){ c = vec4(0.); }`;

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 iPos; layout(location=1) in vec4 aN; layout(location=2) in vec4 bN; layout(location=3) in vec4 seed;
uniform float uT, uMorph, uAspect, uSize, uVis, uDust, uFx, uNight, uScale, uFlow; uniform mat3 uRot; uniform vec3 uOff; uniform vec3 uCol[4];
uniform int uAct; uniform float uGo, uAmp, uTrail, uRate; uniform vec4 uHit; uniform vec4 uTint[4];
out vec4 vC; out float vSoft;
void main(){
  float t = clamp(mix(uMorph * 1.7 - seed.x * .7, uMorph * 2.5 - seed.x * 1.5, uFlow), 0., 1.); t = t*t*(3.-2.*t);
  vec3 n = normalize(uRot * mix(aN.xyz, bN.xyz, t) + 1e-4);
  int ka = int(aN.w + .5), kb = int(bN.w + .5); vec3 col = mix(uCol[ka], uCol[kb], t); float kind = mix(aN.w, bN.w, t);
  float p = 1. / (1. - iPos.z * .22);
  gl_Position = vec4(iPos.x * p / uAspect, iPos.y * p, 0., 1.);
  float face = smoothstep(-.25, .55, n.z);
  float key = max(dot(n, normalize(vec3(-.55, .6, .6))), 0.); float rim = pow(1. - abs(n.z), 2.5) * max(n.x, 0.);
  float lit = mix(.25 + .95 * key + .5 * rim, 1., step(.5, kind) * .55);
  vec3 c = col * mix(1., lit, uNight);
  c += uNight * uCol[1] * rim * .5;
  float a = mix(.07, 1., face) * mix(.62 + .5 * (1. - key), 1., uNight);
  if (uFx > 1.5 && uFx < 2.5) { float x = (iPos.x - uOff.x) / uScale; float h = fract(uT * .32) * 2.6 - 1.3; float tail = h - x; a *= .28 + 1.5 * exp(-max(tail, 0.) * 2.2) * step(-.03, tail); }
  if (uFx > 2.5 && kind > .5 && kind < 1.5) a *= .75 + .35 * sin(uT * 3. + seed.x * 9.) * sin(uT * 7.3 + iPos.y * 6.);
  a *= .82 + .18 * sin(uT * (1. + seed.y * 2.) + seed.z * 60.);
  float grow = 1.;
  if (uAmp > .01) {
    vec3 q = transpose(uRot) * (iPos - uOff) / uScale;             // back into form space
    if (uAct == 2) { float s = abs(dot(q.xy, vec2(-.408, .913))); float e = smoothstep(.25, .5, uGo) * (1. - .55 * smoothstep(.9, 1., uGo)); float h = exp(-s * s / .02) * e * uAmp; c = mix(c, uCol[1] * 1.25, h); a = max(a, h * .9); grow += h * .5; }
    if (uAct == 3 && kind > .5 && kind < 1.5 && q.y < -.72) a *= mix(1., 1. - smoothstep(-.06, .04, q.x - mix(-1.15, 1.15, uGo)), uAmp);
    if (uAct == 6) { float w = exp(-pow((q.x - mix(1.25, -1.35, uGo)) * 3.2, 2.)); float d = length(q - uHit.xyz) - (uT - uHit.w) * 1.15; float r = exp(-d * d * 70.) * exp(-(uT - uHit.w) * .9); float spark = step(.9, fract(seed.y * 13. + uT * (.25 + seed.z * .3))); float h = clamp(max(w * (.55 + .45 * spark), r) + spark * .35, 0., 1.) * uAmp; c = mix(c, mix(uCol[1], uCol[3], h * .6), h); a = mix(a, a * .5 + h, uAmp); grow += h * .7; }
    if (uTrail > 0. && seed.x < uTrail) { float x = fract(uT * uRate + seed.y); vec4 k = uTint[int(seed.z * 3.999)]; int u = int(x < k.z ? k.x : k.y); c = uCol[u] * 1.1; a = smoothstep(0., .05, x) * smoothstep(1., .93, x) * .8; grow += .4; }
    if (uAct == 4 && kind < .5) a *= mix(1., mix(.3, 1., uGo), uAmp);   // a small, crowded shape must not burn white
  }
  float keep = mix(1., step(seed.x, .16) * .75, uDust);
  float big = step(.985, seed.w);
  vSoft = big;
  gl_PointSize = uSize * (.62 + .75 * seed.y + big * 2.6) * p * grow;
  vC = vec4(c, a * uVis * keep * mix(1., .35, big));
}`;
const FS = `#version 300 es
precision mediump float; in vec4 vC; in float vSoft; uniform float uAdd; out vec4 o;
void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = vC.a * mix(smoothstep(1., .55, r), smoothstep(1., 0., r), vSoft); if (a < .004) discard; o = vec4(vC.rgb * a, a * (1. - uAdd)); }`;

const INK = {
  night: [[1.0, .83, .80], [1.0, .50, .16], [1.0, .20, .17], [1.0, .95, .84]],
  dawn:  [[.36, .07, .18], [.62, .13, .10], [.70, .05, .09], [.22, .03, .11]],
  day:   [[.42, .10, .25], [.90, .36, .06], [.82, .13, .11], [.25, .04, .14]],
};
// roads the light can travel, four to a form, eight points each. tint: colour before, colour after, where it changes
const road = (pts) => { const P = pts.map((p) => [p[0], p[1], p[2] || 0]), d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i-1] + Math.hypot(...P[i].map((x, k) => x - P[i-1][k]))); return Array.from({ length: 8 }, (_, j) => { const s = j / 7 * d.at(-1); let i = 1; while (i < P.length - 1 && d[i] < s) i++; const f = (s - d[i-1]) / (d[i] - d[i-1]); return P[i].map((x, k) => P[i-1][k] + (x - P[i-1][k]) * f); }).flat(); };
const roads = (rate, share, wide, list) => ({ rate, share, wide, path: new Float32Array(list.flatMap((l) => road(l[0]))), tint: new Float32Array(list.flatMap((l) => [l[1], l[2], l[3], 0])) });
const mouthful = [[0, 1.05], [.02, .68], [.24, .4], [.42, .1], [.3, -.28], [0, -.48], [-.36, -.36], [-.62, -.2], [-.68, -.5], [-.6, -.8], [-.2, -.84], [.34, -.9]];
const TRAILS = {
  7: roads(.13, .16, .06, [   // kidneys: blood in through the aorta, waste out below, clean blood back up the vena cava
    [[[.07, 1], [.07, .32], [.38, .2], [.55, .24], [.5, .05], [.34, .02], [.3, -.6], [.2, -1]], 2, 3, .56],
    [[[.07, 1], [.07, .28], [-.38, .2], [-.55, .2], [-.5, .02], [-.34, 0], [-.3, -.6], [-.2, -1]], 2, 3, .6],
    [[[.07, 1], [.07, .32], [.38, .2], [.56, .26], [.5, .1], [.3, .12], [-.1, .12], [-.1, 1]], 2, 1, .5],
    [[[.07, 1], [.07, .28], [-.38, .2], [-.56, .2], [-.5, .08], [-.38, .11], [-.1, .13], [-.1, 1]], 2, 1, .55]]),
  8: roads(.09, .09, .09, [0, 1, 2, 3].map((i) => [mouthful.map(([x, y]) => [x + (i - 1.5) * .03, y, (i - 1.5) * .05]), 3, 1, .62])),
  10: roads(.17, .035, .3, [[-.2, .1], [.16, -.1], [-.05, .15], [.1, .05]].map(([x, z]) => [[[x, -.8, z], [x * .9, -.4, z], [x * .4, .2, z * .5], [x * .2, .7, 0], [x * .2, 1.1, 0]], 1, 3, .7])),
};
const FX = { beat: 1, sweep: 2, flame: 3 };

export async function light(canvas, { reduce = false, src, state = {} }) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const phone = matchMedia("(max-width: 760px)").matches;
  const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8;
  let N = phone ? 9000 : 16000; if (mem < 4 || cores < 4) N = Math.min(N, 7000);
  let dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.6);

  const prog = (v, f, tf) => {
    const p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    if (tf) gl.transformFeedbackVaryings(p, tf, gl.SEPARATE_ATTRIBS);
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const sim = prog(SIM_VS, SIM_FS, ["oPos", "oVel"]), draw = prog(VS, FS);

  /* ---- forms ---- */
  const cache = new Map(), ready = new Map();
  const load = (name) => {
    if (!cache.has(name)) cache.set(name, src(name).then((buf) => {
      const n = buf.byteLength / 10, P = new Int16Array(buf, 0, n * 3), R = new Int8Array(buf, n * 6, n * 3), K = new Uint8Array(buf, n * 9, n);
      const nk = new Int8Array(n * 4); for (let i = 0; i < n; i++) { nk[i*4] = R[i*3]; nk[i*4+1] = R[i*3+1]; nk[i*4+2] = R[i*3+2]; nk[i*4+3] = K[i]; }
      const mk = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
      const f = { name, pos: mk(P), nk: mk(nk), n }; ready.set(name, f); return f;
    }).catch((e) => { cache.delete(name); throw e; }));
    return cache.get(name);
  };

  const asp0 = innerWidth / innerHeight, start = new Float32Array(N * 3), seeds = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = 1.1 + Math.random() * 1.2; start[i*3] = Math.cos(a) * r * asp0; start[i*3+1] = Math.sin(a) * r; start[i*3+2] = Math.random() - .5; for (let j = 0; j < 4; j++) seeds[i*4+j] = Math.random(); }
  const buf = (d, u) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u); return b; };
  const pos = [buf(start, gl.DYNAMIC_COPY), buf(start, gl.DYNAMIC_COPY)], vel = [buf(new Float32Array(N * 3), gl.DYNAMIC_COPY), buf(new Float32Array(N * 3), gl.DYNAMIC_COPY)], seedB = buf(seeds, gl.STATIC_DRAW);
  const tf = gl.createTransformFeedback(), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const attr = (loc, b, n, type = gl.FLOAT, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type, norm, 0, 0); };

  /* ---- what the page asks for ---- */
  let stages = [], A = null, B = null, want = null, morph = 1, cur = 0, scatter = 0, dust = 0, vis = 0, night = 1, fx = 0;
  let ox = 0, oy = 0, scale = .7, placed = false, flow = 0, ax = 0, ay = 0, as = .7, arc = [0, 0], wasFlow = false; let amp = 0, actId = 0, go = 0, press = 0, beat = 0, hit = [0, 0, 0, -9], hits = 0; const col = INK.night.map((c) => [...c]);
  const collect = () => { stages = [...document.querySelectorAll("[data-form]")]; };
  collect();
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.target.dataset.form !== "scatter") load(e.target.dataset.form).catch(() => {}); }), { rootMargin: "120% 0px" });
  stages.forEach((s) => near.observe(s));

  let W = 0, H = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener("resize", () => { size(); kick(); }, { passive: true });

  const ptr = { x: 9, y: 9, vx: 0, vy: 0, p: 0, lx: null, ly: 0, t: 0 }; let burst = 0;
  const move = (e) => {
    const x = (e.clientX / W * 2 - 1) * (W / H), y = 1 - e.clientY / H * 2, now = performance.now(), dt = Math.max(8, now - ptr.t) / 1000;
    if (ptr.lx !== null && dt < .2) { ptr.vx = ptr.vx * .5 + (x - ptr.lx) / dt * .5; ptr.vy = ptr.vy * .5 + (y - ptr.ly) / dt * .5; }
    ptr.x = ptr.lx = x; ptr.y = ptr.ly = y; ptr.t = now; ptr.p = 1;
  };
  if (!reduce) {
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", (e) => { ptr.lx = null; move(e); if (!state.act?.press && !e.target.closest("a,button,input,select,textarea,label,summary")) burst = 1; }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { ptr.p = 0; ptr.lx = null; });
  }

  const setForm = async (name) => {
    if (want === name) return; want = name;
    let f; try { f = await load(name); } catch { return; }
    if (want !== name) return;
    if (!A) { A = B = f; morph = 1; return; }
    A = morph > .5 ? B : A; B = f; morph = 0;
  };

  const ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
  let raf = 0, last = performance.now(), T = 0, slow = 0, seen = 0, running = true;
  function step(now) {
    raf = 0;
    const real = (now - last) / 1000; last = now; const dt = Math.min(real, 1 / 30); T += dt;
    const place = (r) => [((r.left + r.width / 2) / W * 2 - 1) * (W / H), 1 - (r.top + r.height / 2) / H * 2, Math.min(r.width, r.height) / H * .94];
    const fl = reduce ? null : state.flow; let pour = false;
    if (fl) {
      const a = fl.from.dataset.part, b = fl.to.dataset.part; load(a).catch(() => {}); load(b).catch(() => {});
      if (ready.has(a) && ready.has(b)) {
        pour = true; A = ready.get(a); B = ready.get(b); want = b; morph = fl.t; [ax, ay, as] = place(fl.from.getBoundingClientRect()); [ox, oy, scale] = place(fl.to.getBoundingClientRect()); placed = true;
        const dx = ox - ax, dy = oy - ay, l = Math.hypot(dx, dy), k = .3 * (fl.i % 2 ? -1 : 1); arc = l > .3 ? [-dy / l * k, Math.abs(dx / l) * Math.abs(k) * (fl.i % 2 ? -1 : 1)] : [k * 1.2, .1];
        fx = FX[(fl.t > .5 ? fl.to : fl.from).dataset.fx] || 0;
      }
    } else if (wasFlow) { if (morph < .5) { B = A; ox = ax; oy = ay; scale = as; } A = B; want = B.name; morph = 1; }
    wasFlow = pour; flow = pour ? 1 : 0;
    // choose the stage nearest the middle of the screen
    let best = pour ? { s: fl.to } : null, bd = 1e9;
    if (!pour) for (const s of stages) { const r = s.getBoundingClientRect(); if (!r.width || r.bottom < H * .06 || r.top > H * .94) continue; const d = Math.abs((r.top + r.bottom) / 2 - H / 2); if (d < bd) { bd = d; best = { s, r }; } }
    const isScatter = best && best.s.dataset.form === "scatter";
    if (best && !isScatter && !pour) {
      setForm(best.s.dataset.form); const [tx, ty, ts] = place(best.r);
      if (!placed || reduce) { ox = tx; oy = ty; scale = ts; placed = true; } else { ox = ease(ox, tx, 9, dt); oy = ease(oy, ty, 14, dt); scale = ease(scale, ts, 6, dt); }
      fx = FX[best.s.dataset.fx] || 0; ax = ox; ay = oy; as = scale;
    }
    { const on = !reduce && state.act && best && best.s === state.act.box; if (on) { if (amp < .02) { go = 0; actId = state.act.id; } go = ease(go, state.act.go, 7, dt); }
      amp = ease(amp, on ? 1 : 0, on ? 5 : 3.5, dt); press = ease(press, on && state.press ? 1 : 0, 6, dt); }
    if (!B && !want && (isScatter || !stages.length)) setForm("hands");   // something to scatter
    const sky = document.documentElement.dataset.sky || "night", ink = INK[sky];
    const q = reduce ? 1 : 1 - Math.exp(-5 * dt); col.forEach((c, i) => c.forEach((v, j) => { c[j] = v + (ink[i][j] - v) * q; }));
    night += ((sky === "night" ? 1 : 0) - night) * q;
    const alone = !best;
    scatter = reduce ? +(alone || isScatter) : ease(scatter, alone || isScatter ? 1 : 0, alone ? 2.2 : 3, dt);
    dust = reduce ? +alone : ease(dust, alone ? 1 : 0, 3, dt); { const goal = alone && sky !== "night" ? 0 : 1; vis = reduce ? goal : ease(vis, goal, goal ? 1.6 : 3, dt); }   // no specks behind daylight reading
    if (!pour) morph = reduce ? 1 : Math.min(1, morph + dt / 1.5);
    ptr.vx *= Math.exp(-7 * dt); ptr.vy *= Math.exp(-7 * dt);
    if (B) paint(dt, sky); burst = 0;
    if (!reduce && running) {
      // keep it smooth: drop resolution, then points, if the device struggles
      seen++; if (seen > 40 && real > .028 && real < .5) slow++;
      if (seen % 120 === 0) { if (slow > 60) { if (dpr > 1) { dpr = Math.max(1, dpr * .72); size(); } else if (N > 4000) N = Math.round(N * .65); } slow = 0; }
      raf = requestAnimationFrame(step);
    } else if (reduce && want && (!B || B.name !== want)) setTimeout(kick, 120);
  }
  function paint(dt) {
    const yaw = reduce ? .3 : Math.sin(T * .42) * .42 + (ptr.x < 5 ? ptr.x * .12 : 0), pit = reduce ? 0 : Math.sin(T * .31) * .07 - (ptr.y < 5 ? ptr.y * .06 : 0);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pit), sx = Math.sin(pit), rot = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    let sc = scale; if (fx === 1) { const e = actId === 1 ? amp * Math.min(1, Math.max(0, go - .1) / .25) * Math.min(1, Math.max(0, .92 - go) / .25) : 0, bpm = 69 + 46 * Math.max(e, press); state.bpm = Math.round(bpm); beat = (beat + dt * bpm / 60) % 1; const b = beat; sc *= 1 + (1 + .5 * amp) * (.055 * Math.exp(-((b - .12) ** 2) / .004) + .03 * Math.exp(-((b - .34) ** 2) / .006)); }
    const j = 1 - cur, asp = W / H;
    const tr = TRAILS[actId], trail = tr ? tr.share * amp : 0, dim = scale ? sc / scale : 1;
    if (actId === 6 && amp > .1 && (state.hit || 0) !== hits) {       // a touch sets off a signal at that spot
      hits = state.hit; const v = [(ptr.x > 5 ? 0 : ptr.x - ox) / sc, (ptr.y > 5 ? 0 : ptr.y - oy) / sc, .25], m = Math.max(1, Math.hypot(v[0], v[1]) / .8); v[0] /= m; v[1] /= m;
      hit = [0, 1, 2].map((i) => rot[i*3] * v[0] + rot[i*3+1] * v[1] + rot[i*3+2] * v[2]).concat(T);
    }
    gl.useProgram(sim.p); gl.bindVertexArray(vao);
    attr(0, pos[cur], 3); attr(1, vel[cur], 3); attr(2, A.pos, 3, gl.SHORT, true); attr(3, B.pos, 3, gl.SHORT, true); attr(4, seedB, 4); attr(5, B.nk, 4, gl.BYTE);
    const u = sim.u;
    gl.uniform1f(u.uT, T); gl.uniform1f(u.uDt, dt); gl.uniform1f(u.uMorph, morph); gl.uniform1f(u.uScatter, scatter); gl.uniform1f(u.uAspect, asp); gl.uniform1f(u.uSnap, reduce ? 1 : 0); gl.uniform1f(u.uBurst, burst); gl.uniform1f(u.uScale, sc);
    gl.uniform1f(u.uScaleA, as * dim); gl.uniform1f(u.uFlow, flow); gl.uniform3f(u.uOffA, ax, ay, 0); gl.uniform2f(u.uArc, arc[0], arc[1]);
    gl.uniform1i(u.uAct, actId); gl.uniform1f(u.uGo, go); gl.uniform1f(u.uAmp, amp); gl.uniform1f(u.uPress, press); gl.uniform1f(u.uTrail, trail); gl.uniform1f(u.uRate, tr ? tr.rate : 0); gl.uniform1f(u.uWide, tr ? tr.wide : 0); if (tr) gl.uniform3fv(u.uPath, tr.path);
    gl.uniformMatrix3fv(u.uRot, false, rot); gl.uniform3f(u.uOff, ox, oy, 0);
    const sp = Math.min(3, Math.hypot(ptr.vx, ptr.vy)); gl.uniform4f(u.uPtr, ptr.x, ptr.y, ptr.p * (.35 + sp * .9) * (1 - .8 * press), .17 + sp * .05); gl.uniform2f(u.uPv, Math.max(-3, Math.min(3, ptr.vx)), Math.max(-3, Math.min(3, ptr.vy)));
    gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, pos[j]); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, vel[j]);
    gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, N); gl.endTransformFeedback(); gl.disable(gl.RASTERIZER_DISCARD);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); cur = j;

    gl.useProgram(draw.p); gl.disableVertexAttribArray(4); gl.disableVertexAttribArray(5);
    attr(0, pos[cur], 3); attr(1, A.nk, 4, gl.BYTE); attr(2, B.nk, 4, gl.BYTE); attr(3, seedB, 4);
    const v = draw.u; gl.uniform1f(v.uFlow, flow); gl.uniform1i(v.uAct, actId); gl.uniform1f(v.uGo, go); gl.uniform1f(v.uAmp, amp); gl.uniform1f(v.uTrail, trail); gl.uniform1f(v.uRate, tr ? tr.rate : 0); gl.uniform4f(v.uHit, ...hit); if (tr) gl.uniform4fv(v.uTint, tr.tint);
    gl.uniform1f(v.uT, reduce ? 1 : T); gl.uniform1f(v.uMorph, morph); gl.uniform1f(v.uAspect, asp); gl.uniform1f(v.uVis, vis); gl.uniform1f(v.uDust, dust); gl.uniform1f(v.uFx, reduce ? 0 : fx); gl.uniform1f(v.uNight, night); gl.uniform1f(v.uScale, sc);
    gl.uniform1f(v.uSize, Math.max(1.9, Math.min(3.9, H * scale / 165)) * dpr * (N < 10000 ? 1.15 : 1)); gl.uniformMatrix3fv(v.uRot, false, rot); gl.uniform3f(v.uOff, ox, oy, 0); gl.uniform3fv(v.uCol, col.flat()); gl.uniform1f(v.uAdd, night * .8);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, N);
  }
  const kick = () => { if (!raf && running) { last = performance.now(); raf = requestAnimationFrame(step); } };
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) kick(); else { cancelAnimationFrame(raf); raf = 0; } });
  if (reduce) addEventListener("scroll", kick, { passive: true });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; canvas.hidden = true; });
  kick();
  return { kick, load, collect };
}
