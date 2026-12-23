// The body of light. One particle field, drawn with plain WebGL2, that takes the
// shape of whatever part of the page you are reading. Move through it and it
// scatters; leave it alone and it mends itself.
//
// Put <div data-form="heart"></div> anywhere: the field forms that shape inside the box.
// data-form="scatter" lets it drift apart. data-fx="beat|sweep|flame" adds a life sign.

const SIM_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 iPos; layout(location=1) in vec3 iVel;
layout(location=2) in vec3 aP; layout(location=3) in vec3 bP; layout(location=4) in vec4 seed;
uniform float uT, uDt, uMorph, uScatter, uAspect, uSnap, uBurst, uScale; uniform mat3 uRot; uniform vec3 uOff; uniform vec4 uPtr; uniform vec2 uPv;
out vec3 oPos; out vec3 oVel;
void main(){
  float t = clamp(uMorph * 1.7 - seed.x * 0.7, 0., 1.); t = t*t*(3.-2.*t);
  vec3 form = uRot * mix(aP, bP, t) * uScale + uOff;
  form += (seed.yzw - .5) * sin(3.1416 * t) * .7 * uScale;
  vec3 drift = vec3((seed.y - .5) * 2.3 * uAspect, (seed.z - .5) * 2.4, (seed.w - .5) * 1.2);
  drift += .07 * vec3(sin(uT*.21 + seed.x*40.), cos(uT*.17 + seed.y*40.), sin(uT*.13 + seed.z*40.));
  float s = clamp(uScatter * 1.5 - seed.w * .5, 0., 1.); s = s*s*(3.-2.*s);
  vec3 goal = mix(form, drift, s);
  if (uSnap > .5) { oPos = goal; oVel = vec3(0.); gl_Position = vec4(2.); return; }
  vec3 d = goal - iPos; float far = length(d);
  float k = (15. + 26. * seed.y) * mix(.16, 1., exp(-far * 2.6));      // the further it was thrown, the slower it heals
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
uniform float uT, uMorph, uAspect, uSize, uVis, uDust, uFx, uNight, uScale; uniform mat3 uRot; uniform vec3 uOff; uniform vec3 uCol[4];
out vec4 vC; out float vSoft;
void main(){
  float t = clamp(uMorph * 1.7 - seed.x * .7, 0., 1.); t = t*t*(3.-2.*t);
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
  float keep = mix(1., step(seed.x, .16) * .75, uDust);
  float big = step(.985, seed.w);
  vSoft = big;
  gl_PointSize = uSize * (.62 + .75 * seed.y + big * 2.6) * p;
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
const FX = { beat: 1, sweep: 2, flame: 3 };

export async function light(canvas, { reduce = false, src }) {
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
  const cache = new Map();
  const load = (name) => {
    if (!cache.has(name)) cache.set(name, src(name).then((buf) => {
      const n = buf.byteLength / 10, P = new Int16Array(buf, 0, n * 3), R = new Int8Array(buf, n * 6, n * 3), K = new Uint8Array(buf, n * 9, n);
      const nk = new Int8Array(n * 4); for (let i = 0; i < n; i++) { nk[i*4] = R[i*3]; nk[i*4+1] = R[i*3+1]; nk[i*4+2] = R[i*3+2]; nk[i*4+3] = K[i]; }
      const mk = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
      return { name, pos: mk(P), nk: mk(nk), n };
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
  let ox = 0, oy = 0, scale = .7, placed = false; const col = INK.night.map((c) => [...c]);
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
    addEventListener("pointerdown", (e) => { ptr.lx = null; move(e); if (!e.target.closest("a,button,input,select,textarea,label,summary")) burst = 1; }, { passive: true });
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
    // choose the stage nearest the middle of the screen
    let best = null, bd = 1e9;
    for (const s of stages) { const r = s.getBoundingClientRect(); if (!r.width || r.bottom < H * .06 || r.top > H * .94) continue; const d = Math.abs((r.top + r.bottom) / 2 - H / 2); if (d < bd) { bd = d; best = { s, r }; } }
    const isScatter = best && best.s.dataset.form === "scatter";
    if (best && !isScatter) {
      setForm(best.s.dataset.form); const { r } = best, tx = ((r.left + r.width / 2) / W * 2 - 1) * (W / H), ty = 1 - (r.top + r.height / 2) / H * 2, ts = Math.min(r.width, r.height) / H * .94;
      if (!placed || reduce) { ox = tx; oy = ty; scale = ts; placed = true; } else { ox = ease(ox, tx, 9, dt); oy = ease(oy, ty, 14, dt); scale = ease(scale, ts, 6, dt); }
      fx = FX[best.s.dataset.fx] || 0;
    }
    if (!B && !want && (isScatter || !stages.length)) setForm("hands");   // something to scatter
    const sky = document.documentElement.dataset.sky || "night", ink = INK[sky];
    const q = reduce ? 1 : 1 - Math.exp(-5 * dt); col.forEach((c, i) => c.forEach((v, j) => { c[j] = v + (ink[i][j] - v) * q; }));
    night += ((sky === "night" ? 1 : 0) - night) * q;
    const alone = !best;
    scatter = reduce ? +(alone || isScatter) : ease(scatter, alone || isScatter ? 1 : 0, alone ? 2.2 : 3, dt);
    dust = reduce ? +alone : ease(dust, alone ? 1 : 0, 3, dt); { const goal = alone && sky !== "night" ? 0 : 1; vis = reduce ? goal : ease(vis, goal, goal ? 1.6 : 3, dt); }   // no specks behind daylight reading
    morph = reduce ? 1 : Math.min(1, morph + dt / 1.5);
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
    let sc = scale; if (fx === 1) { const b = (T * 1.15) % 1; sc *= 1 + .055 * Math.exp(-((b - .12) ** 2) / .004) + .03 * Math.exp(-((b - .34) ** 2) / .006); }
    const j = 1 - cur, asp = W / H;
    gl.useProgram(sim.p); gl.bindVertexArray(vao);
    attr(0, pos[cur], 3); attr(1, vel[cur], 3); attr(2, A.pos, 3, gl.SHORT, true); attr(3, B.pos, 3, gl.SHORT, true); attr(4, seedB, 4);
    const u = sim.u;
    gl.uniform1f(u.uT, T); gl.uniform1f(u.uDt, dt); gl.uniform1f(u.uMorph, morph); gl.uniform1f(u.uScatter, scatter); gl.uniform1f(u.uAspect, asp); gl.uniform1f(u.uSnap, reduce ? 1 : 0); gl.uniform1f(u.uBurst, burst); gl.uniform1f(u.uScale, sc * 2);
    gl.uniformMatrix3fv(u.uRot, false, rot); gl.uniform3f(u.uOff, ox, oy, 0);
    const sp = Math.min(3, Math.hypot(ptr.vx, ptr.vy)); gl.uniform4f(u.uPtr, ptr.x, ptr.y, ptr.p * (.35 + sp * .9), .17 + sp * .05); gl.uniform2f(u.uPv, Math.max(-3, Math.min(3, ptr.vx)), Math.max(-3, Math.min(3, ptr.vy)));
    gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, pos[j]); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, vel[j]);
    gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, N); gl.endTransformFeedback(); gl.disable(gl.RASTERIZER_DISCARD);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 1, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); cur = j;

    gl.useProgram(draw.p); gl.disableVertexAttribArray(4);
    attr(0, pos[cur], 3); attr(1, A.nk, 4, gl.BYTE); attr(2, B.nk, 4, gl.BYTE); attr(3, seedB, 4);
    const v = draw.u;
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
