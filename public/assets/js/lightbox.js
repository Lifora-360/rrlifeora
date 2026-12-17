/*
 * RR Lifeora photo lightbox. Plain JS, no libraries.
 * A thumbnail grows into the full view (and flies back on close), swipe or arrow keys
 * move between photos, dragging down closes. Idea after Kokonut UI's Lightbox Grid (MIT).
 *
 * Markup: <a href="big.webp" data-lightbox="group" data-w="1036" data-h="583" data-caption="…"><img …></a>
 * Hidden items (filtered out) are skipped.
 */
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const CAP = 56;

function fit(w, h) {
  const vw = innerWidth, vh = innerHeight, m = vw < 640 ? 12 : 48;
  const s = Math.min((vw - m * 2) / w, (vh - m * 2 - CAP) / h);
  const W = w * s, H = h * s;
  return { left: (vw - W) / 2, top: (vh - CAP - H) / 2, width: W, height: H };
}
function frame(open, thumb, w, h, r) {
  const ir = w / h, tr = thumb.width / thumb.height;
  const cover = ir > tr ? thumb.height * ir : thumb.width;
  const s = cover / open.width;
  const ix = (open.width - thumb.width / s) / 2, iy = (open.height - thumb.height / s) / 2;
  return {
    t: `translate(${thumb.left + thumb.width / 2 - (open.left + open.width / 2)}px, ${thumb.top + thumb.height / 2 - (open.top + open.height / 2)}px) scale(${s})`,
    clip: `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${r / s}px)`,
  };
}
const OPEN_CLIP = "inset(0px 0px 0px 0px round 12px)";
const onScreen = (b) => b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;

export function initLightbox() {
  const links = [...document.querySelectorAll("a[data-lightbox]")];
  if (!links.length) return;

  const ui = document.createElement("div");
  ui.className = "lbx"; ui.hidden = true;
  ui.setAttribute("role", "dialog"); ui.setAttribute("aria-modal", "true");
  ui.innerHTML = `<div class="lbx-bg"></div><figure class="lbx-pic"><img alt="" draggable="false"></figure>
    <div class="lbx-ui"><div class="lbx-top"><span class="lbx-count"></span><button type="button" class="lbx-btn lbx-x" aria-label="Close">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div>
    <button type="button" class="lbx-btn lbx-prev" aria-label="Previous photo"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg></button>
    <button type="button" class="lbx-btn lbx-next" aria-label="Next photo"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg></button>
    <p class="lbx-cap"></p></div>`;
  document.body.append(ui);
  const bg = ui.querySelector(".lbx-bg"), pic = ui.querySelector(".lbx-pic"), img = pic.querySelector("img");
  const chrome = ui.querySelector(".lbx-ui"), count = ui.querySelector(".lbx-count"), cap = ui.querySelector(".lbx-cap");
  const prevB = ui.querySelector(".lbx-prev"), nextB = ui.querySelector(".lbx-next"), closeB = ui.querySelector(".lbx-x");

  let list = [], i = -1, rect = null, busy = false, lastFocus = null;
  const item = () => list[i];
  const dims = (a) => [+a.dataset.w || a.querySelector("img").naturalWidth || 4, +a.dataset.h || a.querySelector("img").naturalHeight || 3];

  function place() {
    const [w, h] = dims(item());
    rect = fit(w, h);
    Object.assign(pic.style, { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px" });
    cap.style.top = rect.top + rect.height + 16 + "px";
  }
  function fill() {
    const a = item();
    img.src = a.href; img.alt = a.querySelector("img").alt;
    cap.textContent = a.dataset.caption || img.alt;
    ui.setAttribute("aria-label", cap.textContent);
    count.textContent = `${i + 1} / ${list.length}`;
    prevB.setAttribute("aria-disabled", String(i === 0));
    nextB.setAttribute("aria-disabled", String(i === list.length - 1));
    place();
  }
  function thumbFrame(a) {
    const b = a.getBoundingClientRect();
    if (!onScreen(b)) return null;
    const [w, h] = dims(a);
    return frame(rect, b, w, h, parseFloat(getComputedStyle(a).borderTopLeftRadius) || 0);
  }
  const fade = (el, from, to, d = 300) => el.animate({ opacity: [from, to] }, { duration: reduce ? 150 : d, easing: EASE, fill: "both" }).finished;

  function open(a) {
    list = links.filter((l) => l.dataset.lightbox === a.dataset.lightbox && !l.closest("[hidden]"));
    i = list.indexOf(a); lastFocus = a;
    ui.hidden = false; document.documentElement.style.overflow = "hidden";
    fill();
    const f = !reduce && thumbFrame(a);
    a.style.visibility = "hidden";
    busy = true;
    fade(bg, 0, 0.97); fade(chrome, 0, 1);
    const done = () => { busy = false; pic.style.transform = ""; pic.style.clipPath = OPEN_CLIP; };
    if (f) pic.animate({ transform: [f.t, "none"], clipPath: [f.clip, OPEN_CLIP] }, { duration: 520, easing: EASE }).finished.then(done);
    else fade(pic, 0, 1, 200).then(done);
    closeB.focus({ preventScroll: true });
  }
  function close(fromT = "none") {
    if (busy || i < 0) return;
    busy = true;
    const a = item();
    a.scrollIntoView({ block: "nearest", behavior: "instant" });
    const f = !reduce && thumbFrame(a);
    fade(bg, parseFloat(getComputedStyle(bg).opacity), 0, 280); fade(chrome, 1, 0, 200);
    const end = () => {
      ui.hidden = true; document.documentElement.style.overflow = "";
      links.forEach((l) => (l.style.visibility = ""));
      pic.getAnimations().forEach((x) => x.cancel()); [bg, chrome].forEach((e) => e.getAnimations().forEach((x) => x.cancel()));
      pic.style.transform = ""; busy = false; i = -1;
      (lastFocus = a).focus({ preventScroll: true });
    };
    if (f) pic.animate({ transform: [fromT, f.t], clipPath: [OPEN_CLIP, f.clip] }, { duration: 440, easing: EASE, fill: "both" }).finished.then(end);
    else fade(pic, 1, 0, 180).then(end);
  }
  function step(d) {
    if (busy || i + d < 0 || i + d >= list.length) { spring(); return; }
    item().style.visibility = "";
    i += d; fill(); item().style.visibility = "hidden";
    pic.style.transform = "";
    if (!reduce) pic.animate({ transform: [`translateX(${d * 72}px)`, "none"], opacity: [0, 1] }, { duration: 320, easing: EASE });
  }
  function spring() {
    const from = pic.style.transform || "none"; pic.style.transform = "";
    pic.animate({ transform: [from, "none"] }, { duration: 350, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" });
    bg.getAnimations().forEach((x) => x.cancel()); bg.style.opacity = 0.97;
  }

  /* drag: sideways to move, down or up to close */
  let drag = null;
  pic.addEventListener("pointerdown", (e) => {
    if (busy || e.button) return;
    pic.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, axis: null, s: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] };
  });
  pic.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis) { if (Math.hypot(dx, dy) < 6) return; drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
    drag.s.push({ x: e.clientX, y: e.clientY, t: e.timeStamp }); if (drag.s.length > 5) drag.s.shift();
    if (drag.axis === "y") {
      const pull = Math.min(Math.abs(dy) / innerHeight, 1);
      pic.style.transform = `translate(${dx}px, ${dy}px) scale(${1 - pull * 0.45})`;
      bg.getAnimations().forEach((x) => x.cancel());
      bg.style.opacity = 0.97 * (1 - Math.min(Math.abs(dy) / 360, 1) * 0.85);
    } else {
      const blocked = (dx > 0 && i === 0) || (dx < 0 && i === list.length - 1);
      pic.style.transform = `translateX(${blocked ? dx * 0.25 : dx}px)`;
    }
  });
  const up = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    const a = d.s[0], b = d.s[d.s.length - 1], dt = Math.max(1, b.t - a.t);
    const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (d.axis === "y") {
      if (Math.abs(dy) > 110 || Math.abs(vy) > 0.55) close(pic.style.transform); else spring();
    } else if (d.axis === "x") {
      const far = Math.abs(dx) > rect.width * 0.22 || Math.abs(vx) > 0.45;
      if (far) step(dx < 0 ? 1 : -1); else spring();
    }
  };
  pic.addEventListener("pointerup", up);
  pic.addEventListener("pointercancel", up);

  bg.addEventListener("click", () => close());
  closeB.addEventListener("click", () => close());
  prevB.addEventListener("click", () => step(-1));
  nextB.addEventListener("click", () => step(1));
  ui.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Tab") {
      const f = [prevB, nextB, closeB].filter((b) => getComputedStyle(b).display !== "none");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  addEventListener("resize", () => { if (i >= 0) place(); });
  links.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(a); }));
}
