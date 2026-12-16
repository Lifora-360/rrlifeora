// RR Lifeora: logo menu, gentle reveals, journey, filters, lightbox, booking, 3D opening.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- logo dock + menu ---- */
  const dock = $(".dock"), menu = $("#menu");
  if (dock && menu) {
    const open = (on) => {
      dock.setAttribute("aria-expanded", String(on));
      dock.setAttribute("aria-label", on ? "Close menu" : "Open menu");
      document.documentElement.style.overflow = on ? "hidden" : "";
      if (on) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add("open"))); $("a", menu)?.focus({ preventScroll: true }); }
      else { menu.classList.remove("open"); setTimeout(() => { if (dock.getAttribute("aria-expanded") === "false") menu.hidden = true; }, reduce ? 0 : 600); }
    };
    dock.addEventListener("click", () => open(dock.getAttribute("aria-expanded") !== "true"));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && dock.getAttribute("aria-expanded") === "true") { open(false); dock.focus(); } });
    // hide the dock while reading downwards, bring it back on the way up
    let last = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY;
      if (dock.getAttribute("aria-expanded") !== "true") dock.classList.toggle("hide", y > last && y > 240);
      last = y;
    }, { passive: true });
  }

  /* ---- reveals: once, staggered within a section ---- */
  const els = $$(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sibs = $$(".reveal:not(.in)", en.target.closest("section") || document.body);
        const i = Math.max(0, sibs.indexOf(en.target));
        en.target.style.setProperty("--rd", `${Math.min(i, 6) * 90}ms`);
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  } else els.forEach((el) => el.classList.add("in"));

  /* ---- journey: one step per stretch of scroll ---- */
  const journey = $(".journey");
  if (journey) {
    const steps = $$(".journey-steps li", journey), bar = $(".journey-bar i", journey);
    if (reduce || innerHeight < 520 || innerWidth < 761) journey.classList.add("static");
    else {
      const track = $(".journey-track", journey);
      let cur = -1;
      const tick = () => {
        const r = track.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
        const i = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
        if (i !== cur) { steps.forEach((s, k) => s.classList.toggle("on", k === i)); cur = i; }
        if (bar) bar.style.transform = `scaleX(${p})`;
      };
      addEventListener("scroll", () => requestAnimationFrame(tick), { passive: true });
      tick();
    }
  }

  /* ---- filters (doctors, gallery) ---- */
  $$(".chips").forEach((group) => {
    const list = group.parentElement.querySelector("[data-filterable]");
    group.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", group).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      const f = b.dataset.filter;
      $$(":scope > li", list).forEach((li) => { li.hidden = f !== "all" && li.dataset.group !== f; if (!li.hidden) li.classList.add("in"); });
    });
  });

  /* ---- gallery lightbox ---- */
  const lb = $(".lightbox");
  if (lb && lb.showModal) {
    const img = $("img", lb);
    $$("[data-lightbox]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); img.src = a.href; img.alt = $("img", a).alt; lb.showModal(); }));
    $(".lb-close", lb).addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  /* ---- booking: validate, then save to the Google Sheet (or WhatsApp if no endpoint) ---- */
  const form = $("form.book");
  if (form) {
    const q = new URLSearchParams(location.search);
    if (q.get("service")) form.service.value = q.get("service");
    if (q.get("doctor")) form.doctor.value = q.get("doctor");
    if (q.get("branch")) form.branch.value = q.get("branch");
    // only show doctors for the chosen service; "Any available doctor" always stays
    const anyOpt = form.doctor.options[0];
    const docOpts = [...form.doctor.options].slice(1);
    const filterDoctors = () => {
      const svc = form.service.value, keep = form.doctor.value;
      const list = docOpts.filter((o) => !svc || o.dataset.service === svc);
      form.doctor.replaceChildren(anyOpt, ...list);
      form.doctor.value = list.some((o) => o.value === keep) ? keep : "";
      anyOpt.textContent = svc && !list.length ? "Any available doctor (we'll match you)" : "Any available doctor";
    };
    form.service.addEventListener("change", filterDoctors);
    filterDoctors();
    const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    form.date.min = today.toISOString().slice(0, 10);
    const rules = {
      name: (v) => v.trim().length >= 2 || "Please enter your name.",
      phone: (v) => v.replace(/\D/g, "").length >= 10 || "Please enter a phone number we can call (10 digits).",
      branch: (v) => !!v || "Please choose a branch.",
      service: (v) => !!v || "Please choose a service.",
    };
    const check = (k) => {
      const ok = rules[k](form[k].value), err = $("#e-" + k);
      form[k].setAttribute("aria-invalid", ok === true ? "false" : "true");
      if (ok === true) form[k].removeAttribute("aria-describedby"); else form[k].setAttribute("aria-describedby", "e-" + k);
      err.textContent = ok === true ? "" : ok;
      return ok === true;
    };
    Object.keys(rules).forEach((k) => form[k].addEventListener("blur", () => form[k].value && check(k)));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((k) => !check(k));
      if (bad.length) { form[bad[0]].focus(); return; }
      if (form.website.value) return;
      const b = (window.RR_BRANCHES || {})[form.branch.value];
      const doctor = form.doctor.value ? form.doctor.options[form.doctor.selectedIndex].text : "";
      const lines = [
        `Appointment request for ${b.name}`,
        `Name: ${form.name.value.trim()}`,
        `Phone: ${form.phone.value.trim()}`,
        `Service: ${form.service.value}`,
        doctor && `Doctor: ${doctor}`,
        form.date.value && `Preferred date: ${new Date(form.date.value).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`,
        form.email.value && `Email: ${form.email.value.trim()}`,
        form.notes.value.trim() && `Notes: ${form.notes.value.trim()}`,
      ].filter(Boolean).join("\n");
      const waUrl = `https://wa.me/${b.phone}?text=${encodeURIComponent(lines)}`;
      const ok = $(".ok", form), btn = $("button[type=submit]", form);
      const endpoint = form.dataset.endpoint;
      const viaWhatsApp = () => {
        window.open(waUrl, "_blank", "noopener");
        ok.textContent = "WhatsApp has opened with your request. Press send there, and reception will call you to confirm.";
      };
      if (!endpoint) { viaWhatsApp(); return; }
      const data = new URLSearchParams({
        name: form.name.value.trim(), phone: form.phone.value.trim(), branch: b.name,
        service: form.service.value, doctor, date: form.date.value,
        email: form.email.value.trim(), notes: form.notes.value.trim(), page: location.href,
      });
      btn.disabled = true; ok.textContent = "Sending your request…";
      fetch(endpoint, { method: "POST", mode: "no-cors", body: data })
        .then(() => {
          form.reset(); filterDoctors();
          ok.innerHTML = "";
          ok.append("Thank you. Your request has reached our reception team, and they will call you to confirm. ");
          const a = document.createElement("a");
          a.href = waUrl; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Message us on WhatsApp too";
          ok.append(a);
        })
        .catch(viaWhatsApp)
        .finally(() => { btn.disabled = false; });
    });
  }

  /* ---- home opening: the 3D hands (loads only where it will run smoothly) ---- */
  const hero = $(".hero"), canvas = $(".hero-gl");
  if (hero && canvas && !reduce) {
    const conn = navigator.connection;
    const slow = conn && (conn.saveData || /2g/.test(conn.effectiveType || ""));
    const weak = (navigator.hardwareConcurrency || 4) < 4 || (navigator.deviceMemory || 4) < 3;
    const gl = (() => { try { return document.createElement("canvas").getContext("webgl2"); } catch { return null; } })();
    if (gl && !slow && !weak) {
      const start = () => import("./hands.js").then((m) => m.mount(canvas, hero)).catch(() => {});
      "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600);
    }
  }
})();
