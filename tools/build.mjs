// Builds every page into /public.  Run: node tools/build.mjs
// PREVIEW=dir node tools/build.mjs writes a copy that works from any folder (relative .html links).
import { writeFileSync, mkdirSync, rmSync, existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { site, branches, departments, services, doctors, facilities, gallery } from "./data.mjs";
import { dept, moments, troubles, alsoSee, journey, ta } from "./content.mjs";

const PREVIEW = process.env.PREVIEW || "";
const PUB = new URL("../public/", import.meta.url);
const OUT = PREVIEW ? new URL(`file://${PREVIEW.replace(/\/?$/, "/")}`) : PUB;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = (b, text = b.wa) => `https://wa.me/${b.phone.replace("+", "")}?text=${encodeURIComponent(text)}`;
const main = branches[0];
const addr = (b) => `${b.street}, ${b.area}, ${b.city} ${b.pin}`;
const D = Object.fromEntries(departments.map((d) => [d.id, { ...d, ...dept[d.id] }]));
const DOC = Object.fromEntries(doctors.map((d) => [d.id, d]));
const depts = departments.map((d) => D[d.id]);
const deptOf = (doc) => depts.find((d) => d.doctors.includes(doc.id));
const v = (f) => createHash("md5").update(readFileSync(new URL(f, PUB))).digest("hex").slice(0, 8);

// links are written as clean addresses ("departments/cardiology"); the page being built decides how they look
let depth = 0;
const up = () => (PREVIEW ? "../".repeat(depth) : "/");
const u = (path) => { const [p, tail = ""] = path.split(/(?=[?#])/); return PREVIEW ? `${up()}${p || "index"}.html${tail}` : `/${p}${tail}`; };
const a = (f) => `${up()}assets/${f}`;

const I = {
  wa: `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.19 1.6 6.02L4 29l8.13-1.56a12 12 0 0 0 3.9.65h.01C22.68 28.09 28 22.7 28 16.06 28 9.4 22.68 3 16.04 3Zm0 22.9h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-4.82.93.96-4.7-.24-.38a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.45-9.9 9.92-9.9 5.46 0 9.9 4.44 9.9 9.9 0 5.47-4.44 9.92-9.88 9.92Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>`,
  cal: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 6.5h16V20H4zM4 10.5h16M8 4v4m8-4v4"/></svg>`,
};
const callBtn = (b = main, cls = "btn") => `<a class="${cls}" href="tel:${b.phone}">${I.phone}<span>Call ${b.phoneShow}</span></a>`;
const bookBtn = (q = "", cls = "btn line", label = "Book an appointment") => `<a class="${cls}" href="${u("book" + q)}">${label}</a>`;
const stage = (form, cls = "", fx = "") => `<div class="stage ${cls}" data-form="${form}"${fx ? ` data-fx="${fx}"` : ""} aria-hidden="true"></div>`;

/* ---------------- structured data ---------------- */
const HID = `${site.domain}/#hospital`;
const SPEC = { "general-medicine": "PrimaryCare", orthopaedics: "Musculoskeletal", surgery: "Surgical", obstetrics: "Gynecologic", paediatrics: "Pediatric", cardiology: "Cardiovascular", neurology: "Neurologic", nephrology: "Renal", gastro: "Gastroenterologic", emergency: "Emergency", laboratory: "LaboratoryScience" };
const postal = (b) => ({ "@type": "PostalAddress", streetAddress: b.street, addressLocality: `${b.area}, ${b.city}`, addressRegion: "Tamil Nadu", postalCode: b.pin, addressCountry: "IN" });
const hours = (b) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: b.open24 ? "00:00" : "09:00", closes: b.open24 ? "23:59" : "21:00" });
const branchLd = (b) => ({
  "@type": b.open24 ? "Hospital" : "MedicalClinic", "@id": b.open24 ? HID : `${site.domain}/${b.slug}#clinic`, name: b.name, url: b.open24 ? site.domain + "/" : `${site.domain}/${b.slug}`,
  telephone: b.phone, email: site.email, image: `${site.domain}/assets/share/${b.open24 ? "hands" : "pin"}.jpg`, logo: `${site.domain}/assets/img/logo.png`, address: postal(b), openingHoursSpecification: hours(b), hasMap: b.map,
  ...(b.geo ? { geo: { "@type": "GeoCoordinates", latitude: b.geo[0], longitude: b.geo[1] } } : {}),
  ...(b.open24 ? { foundingDate: String(site.founded), sameAs: site.social.map((s) => s.url), medicalSpecialty: [...new Set(departments.map((d) => SPEC[d.id]))], subOrganization: branches.slice(1).map((x) => ({ "@id": `${site.domain}/${x.slug}#clinic` })) } : { parentOrganization: { "@id": HID } }),
});
const crumbsLd = (trail) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", ""], ...trail].map(([n, p], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: `${site.domain}/${p}` })) });

/* ---------------- shell ---------------- */
const nav = [["departments", "Departments"], ["doctors", "Doctors"], ["services", "Your visit"], ["contact", "Locations"], ["facilities", "Facilities"], ["gallery", "Look inside"], ["about", "About us"], ["book", "Book an appointment"]];

function page(path, { title, desc, sky = "night", share = "hands", ld = [], lang = "en", index = true, alt = null, body, next }) {
  depth = path.split("/").length - 1;
  const file = path || "index", url = `${site.domain}/${path}`;
  const html = `<!doctype html>
<html lang="${lang}" data-sky="${sky}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${url}">` : `<meta name="robots" content="noindex">`}${alt ? `\n<link rel="alternate" hreflang="en-IN" href="${site.domain}/">\n<link rel="alternate" hreflang="ta-IN" href="${site.domain}/ta">\n<link rel="alternate" hreflang="x-default" href="${site.domain}/">` : ""}
<meta name="theme-color" content="#2A0A1B">
<meta property="og:type" content="website"><meta property="og:site_name" content="RR Lifeora Hospitals"><meta property="og:locale" content="${lang === "ta" ? "ta_IN" : "en_IN"}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${site.domain}/assets/share/${share}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${a("img/favicon.png")}"><link rel="apple-touch-icon" href="${a("img/logo-touch.png")}">
<link rel="preload" href="${a("fonts/anek-latin.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a("css/site.css")}?v=${v("assets/css/site.css")}">
<script>document.documentElement.classList.add("js")</script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": ld })}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<canvas class="light" aria-hidden="true"></canvas>
<header class="top">
  <a class="brand" href="${u("")}" aria-label="RR Lifeora Hospitals, home"><i aria-hidden="true"></i><span>RR Lifeora</span></a>
  <nav class="top-nav" aria-label="Main">${nav.slice(0, 4).map(([h, l]) => `<a href="${u(h)}"${path === h || path.startsWith(h + "/") ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
  <a class="top-call" href="tel:${main.phone}">${I.phone}<span>${main.phoneShow}</span></a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span></button>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="All pages">${nav.map(([h, l], i) => `<a href="${u(h)}" style="--i:${i}"${path === h ? ' aria-current="page"' : ""}>${l}</a>`).join("")}<a href="${u("ta")}" lang="ta" style="--i:8">தமிழ்</a></nav>
  <ul class="menu-calls">${branches.map((b) => `<li><a href="tel:${b.phone}"><span>${b.place}</span><b>${b.phoneShow}</b><small data-open="${b.id}">${b.hours}</small></a></li>`).join("")}</ul>
</div>
<main id="main">
${body()}
${next ? `<nav class="next" data-sky="day" aria-label="Where next">${next.map(([h, t]) => `<a href="${u(h)}">${t}</a>`).join("")}</nav>` : ""}
</main>
<footer class="foot" data-sky="night">
  <div class="foot-end">
    ${stage("hands", "foot-stage", "flame")}
    <p class="foot-line">Whatever the hour, someone will answer.</p>
    <a class="foot-num" href="tel:${main.phone}">${main.phoneShow}</a>
  </div>
  <div class="foot-grid">
    ${branches.map((b) => `<div><h2><a href="${u(b.slug)}">${b.place}</a></h2><p>${b.name}<br>${b.street}, ${b.area}, ${b.city} ${b.pin}</p><p><a href="tel:${b.phone}">${b.phoneShow}</a><br>${b.hours}</p></div>`).join("\n    ")}
    <div><h2>More</h2><ul>${[["about", "About us"], ["facilities", "Facilities"], ["gallery", "Look inside"], ["book", "Book an appointment"], ["privacy", "Privacy"]].map(([h, l]) => `<li><a href="${u(h)}">${l}</a></li>`).join("")}<li><a href="${u("ta")}" lang="ta">தமிழ்</a></li></ul></div>
    <div><h2>Follow us</h2><ul>${site.social.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`).join("")}<li><a href="mailto:${site.email}">${site.email}</a></li></ul></div>
  </div>
  <p class="foot-base"><span>© ${new Date().getFullYear()} RR Lifeora Hospitals, Madurai</span><span>Developed by Dr Prakash</span></p>
</footer>
<nav class="dock" aria-label="Quick actions"><a href="tel:${main.phone}">${I.phone}Call</a><a href="${wa(main)}" target="_blank" rel="noopener">${I.wa}WhatsApp</a><a href="${u("book")}">${I.cal}Book</a></nav>
<a class="wa" href="${wa(main)}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${I.wa}</a>
<script>window.RR=${JSON.stringify({ forms: a("forms/"), branches: Object.fromEntries(branches.map((b) => [b.id, { place: b.place, open24: !!b.open24, phone: b.phone.replace("+", ""), name: b.name }])) })}</script>
<script type="module" src="${a("js/site.js")}?v=${v("assets/js/site.js")}"></script>
</body>
</html>
`;
  const f = new URL(`${file}.html`, OUT); mkdirSync(new URL("./", f), { recursive: true }); writeFileSync(f, html);
  if (index) sitemap.push([path, alt]);
}
const sitemap = [];

/* ---------------- pieces ---------------- */
const cut = (d, extra = 'loading="lazy"') => `<img src="${a(`img/cut/${d.id}.webp`)}" alt="${esc(d.name)}, ${esc(d.role)}" width="400" height="480" ${extra}>`;
const initials = (d) => d.name.replace(/^(Prof\. )?Dr\. /, "").split(" ").map((w) => w[0]).join("").slice(0, 2);
const face = (d, extra) => `<li class="face" data-group="${esc(d.group)}" data-find="${esc(`${d.name} ${d.role} ${d.service} ${deptOf(d)?.name || ""}`.toLowerCase())}"><a href="${u(`doctors/${d.id}`)}"><span class="tile">${d.noPhoto ? `<i aria-hidden="true">${initials(d)}</i>` : cut(d, extra)}</span><b>${esc(d.name)}</b><span>${esc(d.role)}</span></a></li>`;
// plum, red, orange, gold: the colours of one sunrise
const band = (t) => { const s = [[107, 29, 62], [184, 50, 46], [238, 107, 36], [255, 196, 92]], x = t * 3, i = Math.min(2, x | 0); return `rgb(${s[i].map((c, k) => Math.round(c + (s[i + 1][k] - c) * (x - i))).join(" ")})`; };
const lineup = (first) => `<div class="lineup" tabindex="0" role="group" aria-label="Our doctors, side by side"><ul>${doctors.filter((d) => !d.noPhoto).map((d, i, all) => `<li style="--band:${band(i / (all.length - 1))}"><a href="${u(`doctors/${d.id}`)}">${cut(d, first && i < 6 ? "" : 'loading="lazy"')}<span><b>${esc(d.name)}</b>${esc(d.role)}</span></a></li>`).join("")}</ul></div>`;
const branchRow = (b) => `<li class="place"><h3><a href="${u(b.slug)}">${b.place}</a></h3><p class="open" data-open="${b.id}">${b.hours}</p><p>${b.name}<br>${addr(b)}</p><p class="acts">${callBtn(b)}<a class="btn line" href="${wa(b)}" target="_blank" rel="noopener">WhatsApp</a><a class="txt" href="${b.map}" target="_blank" rel="noopener">Directions</a></p></li>`;
const crumbs = (trail) => `<nav class="crumbs" aria-label="Breadcrumb">${trail.map(([h, l]) => `<a href="${u(h)}">${l}</a>`).join("")}</nav>`;
const lines = (arr) => arr.map((l) => `<span>${l}</span>`).join(" ");
const hero = ({ h1, lead, acts = "", form, fx, pre = "", cls = "" }) => `<section class="hero ${cls}" data-sky="night">
  <div class="hero-txt">${pre}<h1>${lines(h1)}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}${acts ? `<p class="acts">${acts}</p>` : ""}</div>
  ${stage(form, "", fx)}
</section>`;
const bookEnd = (h, p, q = "") => `<section class="ask" data-sky="dawn"><h2>${h}</h2><p class="lead">${p}</p><p class="acts">${bookBtn(q, "btn")}${callBtn(main, "btn line")}</p></section>`;

// a department's moment: the form does what the real thing does while you scroll
const moment = (d) => { const m = moments[d.id]; return `<section class="act" data-sky="night" data-act="${m.id}" aria-labelledby="act-h"><div class="act-pin">
  <div class="act-txt"><h2 id="act-h">${m.h}</h2><ol class="act-say">${m.say.map((x, i) => `<li${i ? "" : ' class="on"'}>${x}</li>`).join("")}</ol>${m.press ? `<div class="act-do"><button type="button" class="btn line act-press">${m.press}</button>${m.bpm ? `<p class="bpm" aria-hidden="true"><b data-bpm>70</b> beats a minute</p>` : ""}</div>` : ""}</div>
  ${stage(d.form, "", d.fx)}
</div></section>`; };
const river = [["heart", "beat", "First, we listen.", "cardiology", "Heart care"], ["brain", "", "Then we think it through.", "neurology", "Brain, spine and nerves"], ["bone", "", "We mend what's broken.", "orthopaedics", "Bones and joints"], ["baby", "", "We wait up with you.", "obstetrics", "Pregnancy and women's health"], ["hands", "flame", "And we put you back together, one calm step at a time.", "", ""]];

/* ================ HOME ================ */
page("", {
  title: "RR Lifeora Multispeciality Hospital, Madurai | Open 24 Hours", alt: true,
  desc: "24-hour multispeciality hospital in Samayanallur, Madurai: emergency, ICU, surgery and 26 doctors. Clinics in New Vilangudi and HMS Colony. Call 81484 28978.",
  ld: [{ "@type": "WebSite", "@id": `${site.domain}/#site`, url: site.domain + "/", name: "RR Lifeora Hospitals", alternateName: ["RR Lifeora", "RR Lifeora Hospital"], publisher: { "@id": HID }, inLanguage: ["en-IN", "ta-IN"] }, ...branches.map(branchLd)],
  body: () => `<section class="hero home" data-sky="night">
  <div class="hero-txt">
    <h1>${lines(["Someone here", "is always awake."])}</h1>
    <p class="lead">RR Lifeora is a multispeciality hospital in Samayanallur, Madurai, with clinics in New Vilangudi and HMS Colony.</p>
    <p class="now" data-now>Open 24 hours at Samayanallur.</p>
    <p class="acts">${callBtn()}${bookBtn()}</p>
  </div>
  ${stage("hands", "", "flame")}
</section>

<section class="say" data-sky="night"><div class="say-pin" data-form="scatter"><h2>When someone you love is unwell, everything scatters.</h2></div></section>
<section class="river" data-sky="night" aria-label="Through the body"><div class="river-pin">
  ${river.map(([form, fx, h, id, l]) => `<div class="bend">${stage(form, "", fx)}<div class="bend-say"><h2>${h}</h2>${id ? `<p><a class="txt" href="${u(`departments/${id}`)}">${l}</a></p>` : ""}</div></div>`).join("\n  ")}
</div></section>

<section class="ails" data-sky="night" aria-labelledby="ails-h">
  <div class="ails-view">${stage("pulse", "", "sweep")}</div>
  <div class="ails-list">
    <h2 id="ails-h">What's troubling you?</h2>
    <ul>${troubles.map((id) => { const d = D[id]; return `<li><a href="${u(`departments/${id}`)}" data-show="${d.form}" data-showfx="${d.fx || ""}"><b>${d.ask}</b><span>${d.people}</span></a></li>`; }).join("\n    ")}</ul>
    <p class="ails-more">Not sure? <a class="txt" href="tel:${main.phone}">Call ${main.phoneShow}</a> and we'll point you to the right doctor.</p>
  </div>
</section>

<section class="team" data-sky="dawn" aria-labelledby="team-h">
  <div class="team-head"><h2 id="team-h">Then morning comes, with 26 doctors in it.</h2><p class="acts"><a class="btn" href="${u("doctors")}">Find your doctor</a></p></div>
  ${lineup()}
</section>

<section class="wrap path" data-sky="day" aria-labelledby="path-h">
  <h2 id="path-h">From the first worry to the last check-up</h2>
  <ol>${journey.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join("")}</ol>
</section>

<section class="wrap where" data-sky="day" aria-labelledby="where-h">
  <h2 id="where-h">Three places in Madurai, one team</h2>
  <ul class="places">${branches.map(branchRow).join("\n  ")}</ul>
</section>`,
});

/* ================ DEPARTMENTS ================ */
page("departments", {
  title: "Departments | RR Lifeora Multispeciality Hospital, Madurai", share: "heart",
  desc: "Heart, bones, kidneys, brain, children, pregnancy, surgery, diabetes, emergency and lab: 11 departments at RR Lifeora Hospital in Samayanallur, Madurai.",
  ld: [crumbsLd([["Departments", "departments"]]), { "@type": "ItemList", itemListElement: depts.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: `${site.domain}/departments/${d.id}` })) }],
  body: () => `<section class="hero idx" data-sky="night"><div class="hero-txt"><h1>${lines(["One body.", "Eleven departments."])}</h1><p class="lead">Every part of you is connected. So are the people who look after it.</p><ul class="jump">${depts.map((d) => `<li><a href="#${d.id}">${d.name}</a></li>`).join("")}</ul></div>${stage("stethoscope")}</section>
${depts.map((d) => `<section class="organ" id="${d.id}" data-sky="night">${stage(d.form, "", d.fx)}<div><h2><a href="${u(`departments/${d.id}`)}">${d.name}</a></h2><p class="lead">${d.line}</p><p class="acts"><a class="btn line" href="${u(`departments/${d.id}`)}">${d.id === "emergency" ? "What we handle" : "Signs, doctors and first visit"}</a></p></div></section>`).join("\n")}
<section class="wrap" data-sky="day"><h2>Also at RR Lifeora</h2><ul class="faces">${alsoSee.map(([l, id]) => face(DOC[id]).replace("<b>", `<em>${l}</em><b>`)).join("")}</ul></section>
${bookEnd("Not sure which one?", "Tell us what's wrong in your own words. We'll find the right doctor.")}`,
});

const pic = (g, set, extra = 'loading="lazy"') => `<a href="${a(`img/gallery/${g.src}.webp`)}" data-lightbox="${set}" data-w="${g.w}" data-h="${g.h}"><img src="${a(`img/gallery/${g.src}.webp`)}" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}" ${extra}></a>`;
const shots = (list, set) => `<ul class="shots">${list.map((g) => `<li class="${g.w > g.h ? "wide" : ""}">${pic(g, set)}</li>`).join("")}</ul>`;
const shot = (src) => gallery.find((g) => g.src === src);
// real photos of the main hospital, on the departments and rooms they show
const deptShots = { emergency: ["samayanallur-emergency", "samayanallur-icu", "samayanallur-monitor"], surgery: ["samayanallur-theatre", "samayanallur-theatre-door"], laboratory: ["samayanallur-analyser", "samayanallur-urine"] };
const roomShot = { "Emergency department": "samayanallur-emergency", ICU: "samayanallur-icu", "Operation theatre": "samayanallur-theatre", Laboratory: "samayanallur-analyser" };

depts.forEach((d, i) => {
  const docs = d.doctors.map((id) => DOC[id]), path = `departments/${d.id}`, q = `?service=${encodeURIComponent(d.service)}`, isER = d.id === "emergency";
  const sib = [depts[(i + 1) % depts.length], depts[(i + 2) % depts.length]];
  page(path, {
    title: `${d.title} | RR Lifeora`, share: d.form,
    desc: `${d.name} at RR Lifeora, Madurai. ${isER ? "Open day and night at Samayanallur" : d.see.slice(0, d.see[0].length + d.see[1].length < 62 ? 2 : 1).join(", ").replace(/:/g, ",")}. Call ${main.phoneShow}.`,
    ld: [branchLd(main), crumbsLd([["Departments", "departments"], [d.name, path]]), { "@type": "MedicalWebPage", url: `${site.domain}/${path}`, name: d.title, specialty: `https://schema.org/${SPEC[d.id]}`, inLanguage: "en-IN", publisher: { "@id": HID }, about: { "@type": "MedicalSpecialty", name: d.name } }],
    body: () => `${hero({ pre: crumbs([["departments", "Departments"]]), h1: [d.name], lead: d.line, form: d.form, fx: d.fx, cls: "long", acts: isER ? callBtn() : bookBtn(q, "btn") + callBtn(main, "btn line") })}
${moment(d)}
<section class="wrap duo" data-sky="day">
  <div><h2>${isER ? "What we handle" : d.id === "laboratory" ? "What we test" : "Come to us for"}</h2><ul class="big">${d.see.map((s) => `<li>${s}</li>`).join("")}</ul></div>
  ${d.now.length ? `<aside class="alarm"><h2>${isER ? "Call this second" : "Don't wait for an appointment"}</h2><ul>${d.now.map((s) => `<li>${s}</li>`).join("")}</ul><p>Our emergency team at Samayanallur is there day and night.</p><p>${callBtn()}</p></aside>` : ""}
</section>
<section class="wrap first" data-sky="day"><h2>${isER ? "When you arrive" : "Your first visit"}</h2><p>${d.first}</p></section>
${deptShots[d.id] ? `<section class="wrap" data-sky="day"><h2>Inside our Samayanallur hospital</h2>${shots(deptShots[d.id].map(shot), "dept")}</section>` : ""}
<section class="wrap" data-sky="day"><h2>${docs.length > 1 ? "Your doctors" : docs.length ? "Your doctor" : "Who will see you"}</h2>${docs.length ? `<ul class="faces">${docs.map((x) => face(x)).join("")}</ul>` : `<p class="note">${d.id === "laboratory" ? "Your doctor orders the test and goes through the result with you. Call to ask about timings and fasting." : "Call reception and we'll tell you which doctor is seeing patients for this today."} <a class="txt" href="tel:${main.phone}">${main.phoneShow}</a></p>`}</section>
<section class="wrap faq" data-sky="day"><h2>People often ask</h2>${d.faq.map(([x, y]) => `<details><summary>${x}</summary><p>${y}</p></details>`).join("")}<p class="fine">General information, not a diagnosis. Your own doctor's advice always comes first.</p></section>`,
    next: [...sib.map((s) => [`departments/${s.id}`, s.name]), ["departments", "All departments"]],
  });
});

/* ================ DOCTORS ================ */
const groups = [...new Set(doctors.map((d) => d.group))];
page("doctors", {
  title: "Doctors in Madurai | 26 Specialists at RR Lifeora Hospital", sky: "dawn", share: "doctors",
  desc: "Find a doctor at RR Lifeora, Madurai: physicians, orthopaedic and general surgeons, gynaecologist, paediatrician, cardiologist, nephrologist, neurosurgeon and more.",
  ld: [crumbsLd([["Doctors", "doctors"]]), { "@type": "ItemList", itemListElement: doctors.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: `${site.domain}/doctors/${d.id}` })) }],
  body: () => `<section class="team solo" data-sky="dawn"><div class="team-head"><h1>The people who will look after you</h1></div>${lineup(true)}</section>
<section class="wrap finder" data-sky="day" aria-labelledby="find-h">
  <h2 id="find-h">Find your doctor</h2>
  <div class="find"><label for="find">Name or problem</label><input id="find" type="search" placeholder="Try “kidney” or “Sonia”" autocomplete="off"></div>
  <div class="chips" role="group" aria-label="Filter by field"><button type="button" aria-pressed="true" data-filter="">Everyone</button>${groups.map((g) => `<button type="button" aria-pressed="false" data-filter="${esc(g)}">${esc(g)}</button>`).join("")}</div>
  <p class="count" role="status"></p>
  <ul class="faces" data-faces>${doctors.map((d) => face(d)).join("\n  ")}</ul>
</section>
${bookEnd("Any doctor will do?", "Leave the doctor blank when you book, and we'll match you with whoever can see you first.")}`,
});

doctors.forEach((d) => {
  const dp = deptOf(d), path = `doctors/${d.id}`, q = `?service=${encodeURIComponent(d.service)}&doctor=${encodeURIComponent(d.id)}`;
  const peers = doctors.filter((x) => x !== d && (dp ? dp.doctors.includes(x.id) : x.group === d.group)).slice(0, 4);
  page(path, {
    title: `${d.name}, ${d.role}${d.name.length + d.role.length < 40 ? " in Madurai" : ""} | RR Lifeora`, sky: "dawn", share: `doctor-${d.id}`,
    desc: `${d.name} (${d.deg}), ${d.role.toLowerCase()} at RR Lifeora Hospitals, Madurai. Book an appointment online or call ${main.phoneShow}.`,
    ld: [crumbsLd([["Doctors", "doctors"], [d.name, path]]), { "@type": "ProfilePage", url: `${site.domain}/${path}`, mainEntity: { "@type": "Person", name: d.name, honorificSuffix: d.deg, jobTitle: d.role, ...(d.noPhoto ? {} : { image: `${site.domain}/assets/img/doctors/${d.id}.webp` }), worksFor: { "@id": HID, "@type": "Hospital", name: site.name } } }],
    body: () => `<section class="profile" data-sky="dawn">
  <div>${crumbs([["doctors", "Doctors"]])}<h1>${esc(d.name)}</h1><p class="lead">${esc(d.role)}<br><small>${esc(d.deg)}</small></p><p class="acts">${bookBtn(q, "btn", "Book a visit")}${callBtn(main, "btn line")}</p></div>
  <div class="profile-pic">${d.noPhoto ? `<i aria-hidden="true">${initials(d)}</i>` : cut(d, 'fetchpriority="high"')}</div>
</section>
<section class="wrap first" data-sky="day"><h2>${d.bio ? "About" : "Where to start"}</h2><p>${d.bio ? esc(d.bio) + " " : ""}${d.branches ? `Sees patients at ${d.branches.join(", ")}. ` : "Call before you come and reception will tell you the consulting days and the branch. "}${dp ? `Part of our <a href="${u(`departments/${dp.id}`)}">${dp.name}</a> team.` : ""}</p></section>
${dp ? `<section class="wrap" data-sky="day"><h2>People come to this team for</h2><ul class="big">${dp.see.map((s) => `<li>${s}</li>`).join("")}</ul></section>` : ""}
${peers.length ? `<section class="wrap" data-sky="day"><h2>Works alongside</h2><ul class="faces">${peers.map((x) => face(x)).join("")}</ul></section>` : ""}`,
    next: [["doctors", "All doctors"], ...(dp ? [[`departments/${dp.id}`, dp.name]] : [["departments", "Departments"]]), ["book" + q, `Book with ${d.name.replace(/^Prof\. /, "")}`]],
  });
});

/* ================ YOUR VISIT ================ */
page("services", {
  title: "Your Visit: What to Bring and Expect | RR Lifeora, Madurai", share: "phone",
  desc: "Coming to RR Lifeora in Madurai? How to book, what to bring, what happens at a first visit, second opinions, referrals and emergencies.",
  ld: [crumbsLd([["Your visit", "services"]])],
  body: () => `${hero({ h1: ["It starts", "with a call."], lead: "You don't need to know the name of the illness or the department. Tell us what's wrong and we'll take it from there.", form: "phone", acts: callBtn() + bookBtn() })}
<section class="wrap path" data-sky="day"><h2>What happens, step by step</h2><ol>${journey.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join("")}</ol></section>
<section class="wrap duo" data-sky="day"><div><h2>Bring these</h2><ul class="big"><li>Every medicine you take, or a photo of the strips</li><li>Old reports, scans and discharge papers</li><li>Your doctor's referral letter, if you have one</li><li>A photo ID</li><li>Someone who can listen with you</li></ul></div>
<div class="cases"><h2>If you're coming for</h2>
<details open><summary>A second opinion</summary><p>Bring the first opinion with you. We'll go through your diagnosis, the treatments available, and the benefits and risks of each, so that the decision is yours. <a href="${u("departments/surgery")}">Surgery</a></p></details>
<details><summary>A referral from your doctor</summary><p>We read the notes and earlier results, arrange what's still needed, and keep your own doctor informed.</p></details>
<details><summary>Diabetes that needs watching</summary><p>Regular reviews of your sugar, medicines, food and activity, with the lab tests that go with them. <a href="${u("departments/general-medicine")}">Diabetes care</a></p></details>
<details><summary>Women's or children's care</summary><p>Pregnancy check-ups, gynaecology and paediatric visits for the whole family. <a href="${u("departments/obstetrics")}">Women</a>, <a href="${u("departments/paediatrics")}">children</a></p></details>
<details><summary>An emergency</summary><p>Don't book. Call <a href="tel:${main.phone}">${main.phoneShow}</a> and come to Samayanallur, at any hour. <a href="${u("departments/emergency")}">Emergency care</a></p></details></div></section>
${bookEnd("Ready when you are", "Send a request and reception will call you back to fix the time.")}`,
});

/* ================ ABOUT ================ */
page("about", {
  title: "About RR Lifeora Hospitals | Madurai, since 2023", share: "lamp",
  desc: "RR Lifeora began in Madurai in 2023: a 24-hour multispeciality hospital in Samayanallur and two neighbourhood clinics, built around listening first.",
  ld: [branchLd(main), crumbsLd([["About us", "about"]])],
  body: () => `${hero({ h1: ["A lamp that", "stays lit."], lead: "RR Lifeora opened in Madurai in 2023 with a simple aim: good care, close to home, with the lights on all night.", form: "lamp", fx: "flame" })}
<section class="creed" data-sky="dawn"><ol><li><b>Listen.</b> Your story comes before any test.</li><li><b>Assess.</b> Carefully, and only what's needed.</li><li><b>Explain.</b> In words you can repeat to your family.</li><li><b>Coordinate.</b> The right people, already talking to each other.</li></ol></section>
<section class="wrap duo" data-sky="day"><div><h2>What we want</h2><p class="lead">Dependable healthcare that puts patients first, within reach of the communities around us.</p></div><div><h2>How we get there</h2><p class="lead">We listen with care, assess responsibly, explain clearly, and bring in the right treatment and specialists for each person.</p></div></section>
<section class="wrap" data-sky="day"><h2>What you can hold us to</h2><ul class="big two"><li>You will be treated with respect and kindness</li><li>Your options will be explained before you decide</li><li>Your records and conversations stay confidential</li><li>If another hospital can do more for you, we'll say so</li></ul></section>
<section class="wrap where" data-sky="day"><h2>Where we are</h2><ul class="places">${branches.map(branchRow).join("")}</ul></section>`,
  next: [["doctors", "Meet the doctors"], ["facilities", "Facilities"], ["gallery", "Look inside"]],
});

/* ================ FACILITIES ================ */
page("facilities", {
  title: "ICU, Operation Theatre & Emergency | RR Lifeora, Madurai", share: "bed",
  desc: "Inside RR Lifeora Hospital, Samayanallur: 24-hour emergency, ICU, operation theatre, inpatient ward, day care, laboratory, scans and pharmacy.",
  ld: [branchLd(main), crumbsLd([["Facilities", "facilities"]])],
  body: () => `${hero({ h1: ["Everything", "within reach."], lead: "From a quick consultation to intensive care, the main hospital at Samayanallur has it under one roof.", form: "bed" })}
<section class="wrap rooms" data-sky="day"><h2>In the hospital</h2><ul>${["Emergency department", "ICU", "Operation theatre", "Inpatient ward", "Day care", "Outpatient department", "Laboratory", "Scans and imaging"].map((n) => { const f = facilities.find((x) => x.name === n); return `<li>${roomShot[n] ? pic(shot(roomShot[n]), "rooms") : ""}<h3>${f.name}</h3><p>${f.text}</p>${n === "Emergency department" ? `<p class="open" data-open="samayanallur">Open 24 hours, every day</p>` : ""}</li>`; }).join("")}</ul></section>
<section class="wrap duo" data-sky="day"><div><h2>People who make it easier</h2><p class="lead">You will meet some of them. The rest keep the rooms clean and the equipment ready.</p></div><ul class="big"><li><b>Reception</b> registers you and shows you where to go</li><li><b>Nursing</b> stays with you through your whole stay</li><li><b>Pharmacy</b> gives your medicines and explains how to take them</li><li><b>Medical records</b> keeps your file complete and ready</li><li><b>Billing</b> answers questions about payments and invoices</li><li><b>Ambulance</b> helps with emergencies and transfers</li></ul></section>
${bookEnd("Want to check something first?", "Ask us about a room, a test or a facility before you travel.")}`,
  next: [["gallery", "Look inside"], ["departments", "Departments"], ["samayanallur", "Samayanallur hospital"]],
});

/* ================ GALLERY ================ */
page("gallery", {
  title: "Look Inside Our Hospital and Clinics | RR Lifeora", sky: "day", share: "pin",
  desc: "Walk through RR Lifeora in Madurai: the emergency room, ICU and operation theatre at Samayanallur, and our clinics in New Vilangudi and HMS Colony.",
  ld: [crumbsLd([["Look inside", "gallery"]]), { "@type": "ImageGallery", url: `${site.domain}/gallery`, image: gallery.map((g) => ({ "@type": "ImageObject", contentUrl: `${site.domain}/assets/img/gallery/${g.src}.webp`, caption: g.alt })) }],
  body: () => `<section class="walk" data-sky="day" style="--n:${gallery.length}"><div class="walk-pin">
  <h1>${lines(["Come in,", "look around."])}</h1>
  <ul class="hall">${gallery.map((g, i) => `<li style="--i:${i}" class="${g.w > g.h ? "wide" : ""}">${pic(g, "gallery", i < 4 ? "" : 'loading="lazy"')}<span>${esc(g.alt.replace(/, (Samayanallur|New Vilangudi|HMS Colony).*$/, ""))}<br>${branches.find((b) => b.gallery === g.g).place}</span></li>`).join("\n  ")}</ul>
</div></section>`,
  next: [["samayanallur", "Samayanallur hospital"], ["vilangudi", "New Vilangudi clinic"], ["hms-colony", "HMS Colony clinic"]],
});

/* ================ CONTACT ================ */
page("contact", {
  title: "Contact & Directions | RR Lifeora Hospitals, Madurai", share: "pin",
  desc: "Samayanallur hospital, open 24 hours: 81484 28978. New Vilangudi clinic: 77088 80338. HMS Colony clinic: 86678 54267. Call, WhatsApp or get directions.",
  ld: [...branches.map(branchLd), crumbsLd([["Locations", "contact"]])],
  body: () => `${hero({ h1: ["Which one is", "nearest you?"], lead: "In an emergency, go to Samayanallur. It is the only branch open through the night.", form: "pin", cls: "short" })}
<section class="wrap where" data-sky="day"><h2 class="vh">Our three locations</h2><ul class="places">${branches.map(branchRow).join("\n")}</ul><p class="note">Something that can wait? Write to <a class="txt" href="mailto:${site.email}">${site.email}</a></p></section>`,
  next: [["book", "Book an appointment"], ["doctors", "Doctors"], ["services", "What to bring"]],
});

branches.forEach((b) => {
  const pics = b.gallery ? gallery.filter((g) => g.g === b.gallery) : [], others = branches.filter((x) => x !== b), q = `?branch=${b.id}`;
  page(b.slug, {
    title: b.open24 ? "24-Hour Hospital in Samayanallur, Madurai | RR Lifeora" : `${b.kind} in ${b.place}, Madurai | RR Lifeora`, share: "pin",
    desc: `${b.name}, ${b.street}, ${b.area}, ${b.city}. ${b.hours}. Call ${b.phoneShow}.`,
    ld: [branchLd(b), crumbsLd([["Locations", "contact"], [b.place, b.slug]])],
    body: () => `${hero({ pre: crumbs([["contact", "Locations"]]), h1: [b.place], lead: b.note, form: b.open24 ? "hands" : "pin", fx: b.open24 ? "flame" : "", acts: callBtn(b) + `<a class="btn line" href="${wa(b)}" target="_blank" rel="noopener">WhatsApp</a>` })}
<section class="wrap duo" data-sky="day"><div><h2>Finding us</h2><p class="lead">${b.name}<br>${addr(b)}${b.landmark ? `<br>${b.landmark}` : ""}</p><p class="open" data-open="${b.id}">${b.hours}</p><p class="acts"><a class="btn" href="${b.map}" target="_blank" rel="noopener">Get directions</a>${bookBtn(q)}</p></div>
<div class="map" data-map="${esc(b.embed)}" data-title="Map of ${esc(b.name)}"><button type="button" class="btn line">Show the map</button></div></section>
<section class="wrap" data-sky="day"><h2>What's here</h2><ul class="big two">${b.lines.map((l) => `<li>${l}</li>`).join("")}</ul></section>
${pics.length ? `<section class="wrap" data-sky="day"><h2>Inside</h2>${shots(pics, "branch")}</section>` : ""}`,
    next: [...others.map((o) => [o.slug, o.place]), ["doctors", "Doctors"]],
  });
});

/* ================ BOOK ================ */
const live = !!site.formEndpoint;
page("book", {
  title: "Book an Appointment | RR Lifeora Hospitals, Madurai", sky: "day", share: "phone",
  desc: "Ask for an appointment at RR Lifeora in Samayanallur, New Vilangudi or HMS Colony, Madurai. Reception calls you back to confirm the time.",
  ld: [crumbsLd([["Book an appointment", "book"]])],
  body: () => `<section class="booking" data-sky="day">
  <div class="booking-side"><h1>${lines(["Tell us when.", "We'll call you."])}</h1><p class="lead">This is a request. Your time is fixed once reception calls you back.</p><p class="urgent">Emergency? Skip the form. ${callBtn()}</p>${stage("phone")}</div>
  <form class="book" novalidate data-endpoint="${esc(site.formEndpoint)}">
    <div class="hp" aria-hidden="true"><label for="f-website">Leave empty</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
    <fieldset><legend>Where?</legend><div class="pick">${branches.map((b) => `<label><input type="radio" name="branch" value="${b.id}"><span><b>${b.place}</b><small>${b.hoursShort}</small></span></label>`).join("")}</div><p class="err" id="e-branch"></p></fieldset>
    <div class="field"><label for="f-service">What for?</label><select id="f-service" name="service"><option value="">Choose a service</option>${services.map((s) => `<option>${esc(s)}</option>`).join("")}</select><p class="err" id="e-service"></p></div>
    <div class="field"><label for="f-doctor">Which doctor? <small>Optional</small></label><select id="f-doctor" name="doctor"><option value="">Any available doctor</option>${doctors.map((d) => `<option value="${d.id}" data-service="${esc(d.service)}" data-name="${esc(d.name)}">${esc(d.name)}, ${esc(d.role)}</option>`).join("")}</select></div>
    <div class="field"><label for="f-date">Which day? <small>Optional</small></label><input id="f-date" name="date" type="date"></div>
    <div class="field"><label for="f-name">Patient's name</label><input id="f-name" name="name" autocomplete="name"><p class="err" id="e-name"></p></div>
    <div class="field"><label for="f-phone">Mobile number</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"><p class="err" id="e-phone"></p></div>
    <div class="field"><label for="f-notes">Anything we should know? <small>Optional</small></label><textarea id="f-notes" name="notes" rows="3"></textarea></div>
    <label class="agree"><input type="checkbox" name="agree" id="f-agree"><span>RR Lifeora may use these details to arrange my visit. <a href="${u("privacy")}">How we handle them</a></span></label><p class="err" id="e-agree"></p>
    <button class="btn" type="submit">${live ? "Send request" : "Send on WhatsApp"}</button>
    <p class="ok" role="status" aria-live="polite"></p>
  </form>
</section>`,
});

/* ================ PRIVACY, 404 ================ */
page("privacy", {
  title: "Privacy | RR Lifeora Hospitals", sky: "day",
  desc: "What RR Lifeora Hospitals does with the details you share when you ask for an appointment.", ld: [crumbsLd([["Privacy", "privacy"]])],
  body: () => `<section class="wrap prose" data-sky="day"><h1>Your details stay with us</h1>
  <h2>What we collect</h2><p>When you ask for an appointment you give us a name, a phone number, the branch and service you want, and, if you choose, a doctor, a day and a note about your health.</p>
  <h2>How it reaches us</h2><p>${live ? "Your request is saved in a private Google Sheet that only our staff can open. Google stores it under its own security and privacy terms. If you message us on WhatsApp instead, WhatsApp's terms apply to that message." : "The form opens WhatsApp with your request written out, and it is sent only when you press send there. WhatsApp's own privacy terms apply to that message. This website does not keep a copy."}</p>
  <h2>What we use it for</h2><p>To call you about your appointment and your care. We don't sell your details or use them for advertising.</p>
  <h2>How long we keep it</h2><p>As long as your care and medical record rules need, and then it is deleted.</p>
  <h2>Your say in it</h2><p>You can ask to see, correct or delete what you sent, or withdraw your consent, by calling any branch or writing to <a href="mailto:${site.email}">${site.email}</a>.</p>
  <h2>This website</h2><p>There are no tracking cookies here. Google Maps loads only if you ask to see a map, and Google then receives your IP address.</p></section>`,
  next: [["book", "Book an appointment"], ["contact", "Locations"], ["", "Home"]],
});
page("404", {
  title: "Page not found | RR Lifeora Hospitals", desc: "This page has moved.", index: false,
  body: () => `<section class="hero lost" data-sky="night"><div class="hero-txt" data-form="scatter"><h1>${lines(["This page", "has drifted off."])}</h1><p class="lead">Try one of these, or call us and we'll help.</p><p class="acts"><a class="btn" href="${u("")}">Home</a><a class="btn line" href="${u("doctors")}">Doctors</a><a class="btn line" href="${u("contact")}">Locations</a></p></div></section>`,
});

/* ================ TAMIL ================ */
page("ta", {
  title: ta.title, desc: ta.desc, lang: "ta", alt: true, ld: branches.map(branchLd),
  body: () => `<section class="hero home" data-sky="night"><div class="hero-txt"><h1>${lines(ta.h1)}</h1><p class="lead">${ta.lead}</p><p class="acts"><a class="btn" href="tel:${main.phone}">${I.phone}<span>${ta.call} ${main.phoneShow}</span></a><a class="btn line" href="${u("book")}">${ta.book}</a></p></div>${stage("hands", "", "flame")}</section>
<section class="ails" data-sky="night"><div class="ails-view">${stage("pulse", "", "sweep")}</div><div class="ails-list"><h2>${ta.whatH}</h2><ul>${ta.what.map(([id, t, s]) => `<li><a href="${u(`departments/${id}`)}" data-show="${D[id].form}" data-showfx="${D[id].fx || ""}"><b>${t}</b><span>${s}</span></a></li>`).join("")}</ul></div></section>
<section class="wrap where" data-sky="day"><h2>${ta.whereH}</h2><ul class="places">${branches.map((b) => { const [p, k, h] = ta.where[b.id]; return `<li class="place"><h3>${p}</h3><p class="open">${h}</p><p>${k}<br><span lang="en">${addr(b)}</span></p><p class="acts"><a class="btn" href="tel:${b.phone}">${I.phone}<span>${b.phoneShow}</span></a><a class="btn line" href="${wa(b, "வணக்கம், முன்பதிவு செய்ய விரும்புகிறேன்.")}" target="_blank" rel="noopener">${ta.whatsapp}</a><a class="txt" href="${b.map}" target="_blank" rel="noopener">${ta.map}</a></p></li>`; }).join("")}</ul></section>
<section class="ask" data-sky="dawn"><h2>${ta.end}</h2><p class="acts"><a class="btn" href="tel:${main.phone}">${I.phone}<span>${main.phoneShow}</span></a></p></section>`,
});

/* ================ files for search engines and old links ================ */
if (!PREVIEW) {
  const alt = `<xhtml:link rel="alternate" hreflang="en-IN" href="${site.domain}/"/><xhtml:link rel="alternate" hreflang="ta-IN" href="${site.domain}/ta"/>`;
  writeFileSync(new URL("sitemap.xml", OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.map(([p, l]) => `  <url><loc>${site.domain}/${p}</loc>${l ? alt : ""}</url>`).join("\n")}\n</urlset>\n`);
  writeFileSync(new URL("robots.txt", OUT), `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
  writeFileSync(new URL("llms.txt", OUT), `# ${site.name}\n\n> Multispeciality hospital in Madurai, Tamil Nadu, established ${site.founded}. Main hospital open 24 hours at Samayanallur, plus two clinics.\n\n## Locations\n${branches.map((b) => `- ${b.name} (${b.kind}), ${addr(b)}. ${b.hours}. Phone ${b.phoneShow}.`).join("\n")}\n\n## Departments\n${depts.map((d) => `- [${d.name}](${site.domain}/departments/${d.id}): ${d.see.join(", ")}`).join("\n")}\n\n## Doctors\n${doctors.map((d) => `- [${d.name}](${site.domain}/doctors/${d.id}), ${d.deg}: ${d.role}`).join("\n")}\n\n## More\n${["services", "facilities", "gallery", "about", "contact", "book", "ta"].map((p) => `- ${site.domain}/${p}`).join("\n")}\n`);
  writeFileSync(new URL("_redirects", OUT), [
    ["/rrs/", "/"], ["/rrs/aboutus/", "/about"], ["/aboutus", "/about"], ["/rrs/doctors/", "/doctors"], ["/rrs/our-gallery/", "/gallery"], ["/our-gallery", "/gallery"],
    ["/rrs/facilities/", "/facilities"], ["/rrs/departments/", "/departments"], ["/rrs/contact-us/", "/contact"], ["/contact-us", "/contact"], ["/rrs/contact/", "/contact"],
    ["/rrs/book-an-appointment/", "/book"], ["/book-an-appointment", "/book"], ["/rrs/services/", "/services"], ["/rrs/rr1-vilangudi/", "/vilangudi"], ["/rr1-vilangudi", "/vilangudi"],
    ["/rrs/doctors-post/dr-v-shanmuganathan/", "/doctors/shanmuganathan"], ["/rrs/find-a-location/", "/contact"], ["/find-a-location", "/contact"],
  ].map(([x, y]) => `${x} ${y} 301`).join("\n") + "\n");
  writeFileSync(new URL("_headers", OUT), `/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/forms/*\n  Cache-Control: public, max-age=2592000\n/assets/img/*\n  Cache-Control: public, max-age=2592000\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n`);
}
console.log("built", sitemap.length + 1, "pages");
