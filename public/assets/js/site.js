// RR Lifeora: sky, menu, open-now, the light, the line of doctors, the walk, search and booking.
import { light } from "./light.js";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, RR = window.RR;
const onScroll = []; let ticking = false;
const run = () => { ticking = false; for (const f of onScroll) f(); };
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
addEventListener("resize", run, { passive: true });

/* ---- night, dawn, day: whichever section holds the middle of the screen sets the sky ---- */
const skies = $$("[data-sky]").filter((e) => e !== root);
onScroll.push(() => {
  const m = innerHeight * .56; let s = null;
  for (const e of skies) { const r = e.getBoundingClientRect(); if (r.top <= m && r.bottom > m) { s = e; break; } }
  if (s && root.dataset.sky !== s.dataset.sky) root.dataset.sky = s.dataset.sky;
});

/* ---- header and menu ---- */
const top = $(".top"), burger = $(".burger"), menu = $("#menu"); let lastY = scrollY;
onScroll.push(() => { const y = scrollY; if (Math.abs(y - lastY) > 6) { top.classList.toggle("away", y > lastY && y > 200 && !root.classList.contains("menu-on")); lastY = y; } });
const openMenu = (on) => {
  burger.setAttribute("aria-expanded", on); burger.firstElementChild.textContent = on ? "Close" : "Menu"; root.classList.toggle("menu-on", on); document.body.style.overflow = on ? "hidden" : "";
  for (const e of [$("main"), $(".foot")]) e.inert = on;
  if (on) { menu.hidden = false; menu.offsetWidth; menu.classList.add("on"); } else { menu.classList.remove("on"); setTimeout(() => { if (burger.getAttribute("aria-expanded") === "false") menu.hidden = true; }, reduce ? 0 : 700); }
};
burger.addEventListener("click", () => openMenu(burger.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("menu-on")) { openMenu(false); burger.focus(); } });

/* ---- what is open right now in Madurai ---- */
const clock = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const h = +p.hour, clinics = h >= 9 && h < 21, t = `${h % 12 || 12}:${p.minute} ${h < 12 ? "am" : "pm"}`;
  $$("[data-open]").forEach((e) => { const b = RR.branches[e.dataset.open], ok = b.open24 || clinics; e.classList.toggle("yes", ok); e.classList.toggle("no", !ok); e.textContent = b.open24 ? "Open now, 24 hours" : ok ? "Open now, until 9 pm" : `Closed now, opens ${h < 9 ? "at 9 am" : "9 am tomorrow"}`; });
  const n = $("[data-now]"); if (n) n.textContent = `It's ${t} in Madurai. ${clinics ? "All three branches are open." : "Samayanallur is open. The clinics open at 9 am."}`;
};
clock(); setInterval(clock, 30000);

/* ---- the pour: one stream of light runs through the body as you scroll ---- */
const state = {};
const river = $(".river");
const roomy = !reduce && innerHeight >= 520;
if (river && roomy) {
  river.classList.add("live"); const steps = $$(".bend", river), boxes = steps.map((x) => $(".stage", x)), HOLD = .4;
  boxes.forEach((b) => { b.dataset.part = b.dataset.form; b.removeAttribute("data-form"); });
  onScroll.push(() => {
    const r = river.getBoundingClientRect(), H = innerHeight;
    if (r.top > H * .4 || r.bottom < H * .4) { state.flow = null; return; }
    const x = Math.min(.9999, Math.max(0, -r.top / (r.height - H))) * (boxes.length - 1 + HOLD), i = Math.min(boxes.length - 1, Math.floor(x)), f = Math.min(1, Math.max(0, (x - i - HOLD) / (1 - HOLD)));
    const j = Math.min(boxes.length - 1, i + 1); state.flow = { from: boxes[i], to: boxes[j], t: j === i ? 1 : f, i };
    const now = f > .5 ? j : i; steps.forEach((s, k) => { s.classList.toggle("on", k === now && Math.abs(f - .5) > .2); });
  });
}

/* ---- each department's moment: scroll tells the story, a press joins in ---- */
const act = $(".act");
if (act && roomy) {
  act.classList.add("live"); const says = $$(".act-say li", act), box = $(".stage", act), btn = $(".act-press", act), bpm = $("[data-bpm]", act); let on = false, shown = 0;
  onScroll.push(() => {
    const r = act.getBoundingClientRect(), H = innerHeight; on = r.top < H * .55 && r.bottom > H * .45;
    const go = Math.min(1, Math.max(0, (H * .1 - r.top) / (r.height - H))); state.act = on ? { box, id: +act.dataset.act, go, press: !!btn } : null; if (!on) state.press = false;
    const n = go < .36 ? 0 : go < .72 ? 1 : 2; says.forEach((s, k) => s.classList.toggle("on", k === n));
  });
  const down = () => { if (on) { state.press = true; state.hit = (state.hit || 0) + 1; } }, up = () => { state.press = false; };
  if (btn) {
    act.addEventListener("pointerdown", (e) => { if (e.button === 0) down(); }); for (const k of ["pointerup", "pointercancel", "blur"]) addEventListener(k, up);
    btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(); }); btn.addEventListener("keyup", up); btn.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  if (bpm) setInterval(() => { if (on && state.bpm && state.bpm !== shown) bpm.textContent = shown = state.bpm; }, 250);
}

/* ---- the light ---- */
const embedded = window.RR_FORMS; // offline preview carries its forms with it
light($(".light"), {
  reduce, state,
  src: (n) => embedded ? import(`${embedded}${n}.js`).then((m) => Uint8Array.from(atob(m.default), (c) => c.charCodeAt(0)).buffer) : fetch(`${RR.forms}${n}.bin`).then((r) => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }),
}).catch(() => {});

/* ---- what's troubling you: the list drives the form ---- */
const ails = $(".ails");
if (ails) {
  const st = $(".stage", ails), items = $$("li a", ails); let hoverT = 0;
  const show = (el) => { if (el.classList.contains("on")) return; items.forEach((i) => i.classList.toggle("on", i === el)); st.dataset.form = el.dataset.show; st.dataset.fx = el.dataset.showfx; };
  items.forEach((el) => { el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hoverT = performance.now(); show(el); } }); el.addEventListener("focus", () => { hoverT = performance.now(); show(el); }); });
  // on phones the form sits above the list, so lines fade out before they slide under it
  const under = [$("h2", ails), ...items, $(".ails-more", ails)].filter(Boolean);
  onScroll.push(() => { const phone = innerWidth < 761, edge = innerHeight * .4; under.forEach((e) => { e.style.opacity = phone ? (e.getBoundingClientRect().top < edge ? Math.max(0, 1 - (edge - e.getBoundingClientRect().top) / 46) || 0 : "") : ""; }); });
  onScroll.push(() => {
    if (performance.now() - hoverT < 900) return;
    const m = innerHeight * (innerWidth < 761 ? .62 : .5); let best = items[0], d = 1e9;
    for (const i of items) { const r = i.getBoundingClientRect(), x = Math.abs((r.top + r.bottom) / 2 - m); if (x < d) { d = x; best = i; } }
    show(best);
  });
}

/* ---- the line of doctors: scrolling down walks along it ---- */
$$(".team").forEach((team) => {
  const head = $(".team-head", team), line = $(".lineup", team), inner = document.createElement("div"); inner.className = "team-in"; inner.append(head, line); team.append(inner);
  const still = () => reduce || innerWidth < 761 || innerHeight < 520;
  const set = () => team.classList.toggle("still", still()); set(); addEventListener("resize", set);
  onScroll.push(() => { if (still()) return; const r = team.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); line.scrollLeft = p * (line.scrollWidth - line.clientWidth); });
});

/* ---- the walk through the clinics ---- */
const walk = $(".walk");
if (walk) {
  const li = $$(".hall li", walk), h1 = $("h1", walk), GAP = 620, START = -1900; let cam = START, raf = 0;
  const flat = () => reduce || innerHeight < 520; walk.classList.toggle("flat", flat());
  const draw = () => {
    raf = 0; if (flat()) return;
    const r = walk.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), goal = START + p * (li.length * GAP + 60 - START);
    cam += (goal - cam) * .14; const side = innerWidth < 761 ? innerWidth * .2 : Math.min(innerWidth * .27, 460);
    li.forEach((el, i) => { const z = cam - (i + 1) * GAP, s = i % 2 ? 1 : -1, near = Math.max(0, Math.min(1, (z + 2600) / 1500)), gone = z > 330 ? Math.max(0, 1 - (z - 330) / 200) : 1; el.style.transform = `translate3d(${s * side}px, ${(i % 3 - 1) * 14}px, ${Math.min(z, 640)}px) rotateY(${-s * 16}deg)`; el.style.opacity = near * gone; el.style.zIndex = 100 - i; el.style.pointerEvents = near * gone > .5 ? "auto" : "none"; el.lastElementChild.style.opacity = Math.max(0, Math.min(1, (z + 620) / 260)); el.style.visibility = near * gone ? "visible" : "hidden"; });
    const k = Math.max(0, Math.min(1, (cam - START) / 900)); h1.style.opacity = 1 - k; h1.style.transform = `scale(${1 + k * .5})`;
    if (Math.abs(goal - cam) > .5) raf = requestAnimationFrame(draw);
  };
  onScroll.push(() => { if (!raf) raf = requestAnimationFrame(draw); });
  $$(".hall a", walk).forEach((x, i) => x.addEventListener("focus", () => { if (!flat() && x.matches(":focus-visible")) { const t = walk.offsetTop + ((i + 1) * GAP - 40 - START) / (li.length * GAP + 60 - START) * (walk.offsetHeight - innerHeight); scrollTo({ top: t, behavior: "instant" }); } }));
}
if ($("a[data-lightbox]")) import("./lightbox.js").then((m) => m.initLightbox()).catch(() => {});

/* ---- find a doctor ---- */
const faces = $("[data-faces]");
if (faces) {
  const box = $("#find"), chips = $$(".chips button"), count = $(".count"); let g = "";
  const same = { heart: "cardio", kidney: "nephro", bone: "ortho", child: "paediatric", baby: "paediatric", children: "paediatric", brain: "neuro", nerve: "neuro", cancer: "oncolog", sugar: "general medicine", diabetes: "general medicine", fever: "general medicine", pregnancy: "obstetrics", pregnant: "obstetrics", women: "obstetrics", ear: "ent ", nose: "ent ", throat: "ent ", knee: "ortho", back: "ortho", stomach: "surgeon", operation: "surgeon", orthopedic: "orthopaedic", pediatric: "paediatric", gynecologist: "gynaecolog", gynaecologist: "gynaecolog" };
  const go = () => {
    const q = box.value.trim().toLowerCase(), words = q ? [q, ...(same[q] ? [same[q]] : [])] : []; let n = 0;
    $$(".face", faces).forEach((f) => { const ok = (!g || f.dataset.group === g) && (!words.length || words.some((w) => (" " + f.dataset.find + " ").includes(" " + w))); f.hidden = !ok; n += ok; });
    count.textContent = q || g ? (n ? `${n} doctor${n > 1 ? "s" : ""}` : "No match. Try a simpler word, or call us and we'll suggest someone.") : "";
  };
  box.addEventListener("input", go); chips.forEach((c) => c.addEventListener("click", () => { g = c.dataset.filter; chips.forEach((x) => x.setAttribute("aria-pressed", x === c)); go(); })); go();
}

/* ---- maps only when asked ---- */
$$("[data-map]").forEach((m) => $("button", m).addEventListener("click", () => { const f = document.createElement("iframe"); f.src = m.dataset.map; f.title = m.dataset.title; f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true; m.replaceChildren(f); }));

/* ---- booking ---- */
const form = $("form.book");
if (form) {
  const q = new URLSearchParams(location.search), F = form.elements, docs = [...F.doctor.options].slice(1), any = F.doctor.options[0];
  const fit = () => { const s = F.service.value, keep = F.doctor.value, list = docs.filter((o) => !s || o.dataset.service === s); F.doctor.replaceChildren(any, ...list); F.doctor.value = list.some((o) => o.value === keep) ? keep : ""; };
  if (q.get("service")) F.service.value = q.get("service"); if (q.get("doctor")) F.doctor.value = q.get("doctor"); if (q.get("branch")) F.branch.value = q.get("branch");
  F.service.addEventListener("change", fit); fit();
  F.doctor.addEventListener("change", () => { const o = F.doctor.selectedOptions[0]; if (o.dataset.service && !F.service.value) { F.service.value = o.dataset.service; fit(); } });
  F.date.min = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const rules = {
    branch: () => F.branch.value ? "" : "Choose a branch.", service: () => F.service.value ? "" : "Choose what you're coming for. If you're not sure, pick General Medicine.",
    name: () => F.name.value.trim().length > 1 ? "" : "Enter the patient's name.", phone: () => /^(?:\+?91|0)?[6-9]\d{9}$/.test(F.phone.value.replace(/[\s()-]/g, "")) ? "" : "Enter a 10-digit Indian mobile number.",
    agree: () => F.agree.checked ? "" : "Tick this so that we can use your details to call you.",
  };
  const el = (k) => k === "branch" ? F.branch[0] : F[k];
  const check = (k) => { const msg = rules[k](), e = $("#e-" + k); e.textContent = msg; const i = el(k); i.setAttribute("aria-invalid", !!msg); if (msg) i.setAttribute("aria-describedby", "e-" + k); else i.removeAttribute("aria-describedby"); return !msg; };
  ["name", "phone", "service", "agree"].forEach((k) => F[k].addEventListener("change", () => check(k))); [...F.branch].forEach((r) => r.addEventListener("change", () => check("branch")));
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const bad = Object.keys(rules).filter((k) => !check(k)); if (bad.length) { el(bad[0]).focus(); return; } if (F.website.value) return;
    const b = RR.branches[F.branch.value], doc = F.doctor.selectedOptions[0]?.dataset.name || "", ok = $(".ok", form), btn = $("button[type=submit]", form);
    const text = [`Appointment request for ${b.name}, ${b.place}`, `Name: ${F.name.value.trim()}`, `Phone: ${F.phone.value.trim()}`, `Service: ${F.service.value}`, doc && `Doctor: ${doc}`, F.date.value && `Preferred date: ${new Date(F.date.value + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`, F.notes.value.trim() && `Notes: ${F.notes.value.trim()}`].filter(Boolean).join("\n");
    const link = `https://wa.me/${b.phone}?text=${encodeURIComponent(text)}`, viaWa = (lead) => { const w = document.createElement("a"); w.href = link; w.target = "_blank"; w.rel = "noopener"; w.textContent = "Open WhatsApp"; ok.replaceChildren(lead, w); };
    if (!form.dataset.endpoint) { window.open(link, "_blank", "noopener"); viaWa("Your request is written out in WhatsApp. Press send there and reception will call you back. Didn't open? "); return; }
    btn.disabled = true; ok.textContent = "Sending your request…";
    try {
      const r = await fetch(form.dataset.endpoint, { method: "POST", body: new URLSearchParams({ name: F.name.value.trim(), phone: F.phone.value.trim(), branch: b.name, service: F.service.value, doctor: doc, date: F.date.value, email: "", notes: F.notes.value.trim(), page: location.pathname }) });
      if ((await r.json()).result !== "ok") throw 0; form.reset(); fit(); ok.textContent = "Request received. Reception will call you back to fix the time.";
    } catch { viaWa("Your request didn't go through. Send it on WhatsApp instead: "); } finally { btn.disabled = false; }
  });
}
run();
