// Builds every page into /public. Run: node tools/build.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { site, branches, care, departments, services, doctors, facilities, support, gallery } from "./data.mjs";

const OUT = new URL("../public/", import.meta.url);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = (b) => `https://wa.me/${b.phone.replace("+", "")}?text=${encodeURIComponent(b.wa)}`;
const main = branches[0];
const addr = (b) => `${b.street}, ${b.area}, ${b.city} ${b.pin}`;

const ICON = {
  wa: `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.19 1.6 6.02L4 29l8.13-1.56a12 12 0 0 0 3.9.65h.01C22.68 28.09 28 22.7 28 16.06 28 9.4 22.68 3 16.04 3Zm0 22.9h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-4.82.93.96-4.7-.24-.38a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.45-9.9 9.92-9.9 5.46 0 9.9 4.44 9.9 9.9 0 5.47-4.44 9.92-9.88 9.92Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M5 12h14m-5-5 5 5-5 5"/></svg>`,
};

const nav = [
  ["index.html", "Home"], ["about.html", "About us"], ["services.html", "How we help"], ["departments.html", "Departments"],
  ["doctors.html", "Doctors"], ["facilities.html", "Facilities"], ["gallery.html", "Gallery"], ["contact.html", "Contact us"], ["book.html", "Book an appointment"],
];

function head({ title, desc, path, extra = "" }) {
  const url = `${site.domain}/${path === "index.html" ? "" : path.replace(".html", "")}`;
  const schema = {
    "@context": "https://schema.org", "@type": "Hospital", name: site.name, url: site.domain, email: site.email,
    telephone: main.phone, openingHours: "Mo-Su 00:00-23:59", foundingDate: String(site.founded),
    address: { "@type": "PostalAddress", streetAddress: main.street, addressLocality: `${main.area}, ${main.city}`, postalCode: main.pin, addressRegion: "Tamil Nadu", addressCountry: "IN" },
    sameAs: site.social.map((s) => s.url),
    department: branches.slice(1).map((b) => ({ "@type": "MedicalClinic", name: b.name, telephone: b.phone, address: { "@type": "PostalAddress", streetAddress: b.street, addressLocality: `${b.area}, ${b.city}`, postalCode: b.pin, addressCountry: "IN" } })),
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#FAF6F2">
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${site.domain}/assets/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&family=Noto+Serif+Tamil:wght@400;500&display=swap">
<link rel="stylesheet" href="assets/css/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(schema)}</script>
${extra}
</head>
<body>`;
}

function header(current) {
  return `<a class="skip" href="#main">Skip to content</a>
<button class="dock" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu">
  <img src="assets/img/logo-mark.png" alt="" width="44" height="41"><span class="dock-word">RR Lifeora</span><span class="dock-bars" aria-hidden="true"><i></i><i></i></span>
</button>
<div class="menu" id="menu" hidden>
  <div class="menu-in">
    <nav class="menu-nav" aria-label="Pages">
      ${nav.map(([h, l], i) => `<a href="${h}"${h === current ? ' aria-current="page"' : ""} style="--i:${i}">${l}</a>`).join("\n      ")}
    </nav>
    <div class="menu-side">
      <p class="label">Call any branch</p>
      ${branches.map((b) => `<a class="menu-call" href="tel:${b.phone}"><span>${b.place}</span><b>${b.phoneShow}</b><small>${b.hoursShort}</small></a>`).join("\n      ")}
      <img class="menu-logo" src="assets/img/logo-light.png" alt="RR Lifeora Hospital" width="300" height="87" loading="lazy">
    </div>
  </div>
</div>
<main id="main">`;
}

function whereNext(links) {
  return `<section class="next" aria-labelledby="next-h">
  <div class="wrap">
    <p class="label reveal">Where next</p>
    <h2 id="next-h" class="visually-hidden">Where next</h2>
    <div class="next-links">
      ${links.map(([h, t, s]) => `<a class="reveal" href="${h}">${t}<small>${s}</small></a>`).join("\n      ")}
    </div>
  </div>
</section>`;
}

function footer(file) {
  const u = encodeURIComponent(`${site.domain}/${file === 'index.html' ? '' : file}`);
  const share = file && file !== 'index.html' && file !== '404.html' ? `<p class="label foot-h">Share this page</p><ul class="share"><li><a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a></li><li><a href="https://twitter.com/intent/tweet?url=${u}" target="_blank" rel="noopener">X</a></li><li><a href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="mailto:?subject=RR%20Lifeora%20Hospitals&body=${u}">Email</a></li></ul>` : '';
  return `</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <img src="assets/img/logo.png" alt="RR Lifeora Hospital" width="220" height="64" loading="lazy">
      <p class="foot-line">Patient-focused care with modern facilities and people who are committed to your well-being. Open 24 hours at Samayanallur.</p>
    </div>
    <div class="foot-grid">
      <div><p class="label">Pages</p><ul>${[["index.html", "Home"], ["about.html", "About us"], ["facilities.html", "Facilities"], ["doctors.html", "Doctors"], ["departments.html", "Departments"], ["gallery.html", "Gallery"], ["contact.html", "Contact us"], ["book.html", "Book an appointment"]].map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>
      <div><p class="label">Our locations</p><ul>${branches.map((b) => `<li><a href="${b.slug}.html"><b>${b.name}</b><br>${addr(b)}</a></li>`).join("")}</ul></div>
      <div><p class="label">Call us</p><ul>${branches.map((b) => `<li><a href="tel:${b.phone}">${b.place} · ${b.phoneShow}</a></li>`).join("")}<li><a href="mailto:${site.email}">${site.email}</a></li></ul>
        <p class="label foot-h">Visiting hours</p><p>24/7 at Samayanallur</p></div>
      <div><p class="label">Follow us</p><ul>${site.social.map((s) => `<li><a href="${s.url}" rel="noopener" target="_blank">${s.name}</a></li>`).join("")}</ul>${share}</div>
    </div>
    <div class="foot-base"><p>© ${new Date().getFullYear()} RR Lifeora Hospitals, Madurai. All rights reserved.</p><p><a href="privacy.html">Privacy</a> · Developed by Dr Prakash</p></div>
  </div>
</footer>
<a class="wa-float" href="${wa(main)}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${ICON.wa}</a>
<script src="assets/js/site.js" defer></script>
</body>
</html>`;
}

function page(file, meta, body, next) {
  const html = head({ ...meta, path: file }) + header(file) + body + (next ? whereNext(next) : "") + footer(file);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(new URL(file, OUT), html);
}

const docCard = (d) => `<li class="doc reveal" data-group="${esc(d.group)}">
        <figure class="doc-photo">${d.noPhoto ? `<span class="doc-initials" aria-hidden="true">${d.name.replace(/^(Prof\. )?Dr\. /, "").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>` : `<img src="assets/img/doctors/${d.id}.webp" alt="Portrait of ${esc(d.name)}" width="440" height="550" loading="lazy">`}</figure>
        <h3>${esc(d.name)}</h3>
        <p class="doc-deg">${esc(d.deg)}</p>
        <p class="doc-role">${esc(d.role)}</p>
        ${d.branches ? `<p class="doc-where">${d.branches.join(" · ")}</p>` : ""}
        ${d.bio ? `<details class="doc-bio"><summary>About ${esc(d.name.split(" ").slice(-1)[0])}</summary><p>${esc(d.bio)}</p></details>` : ""}
        <a class="doc-book" href="book.html?service=${encodeURIComponent(d.service)}&doctor=${encodeURIComponent(d.formName || d.name)}">Book a visit ${ICON.arrow}</a>
      </li>`;

const branchCard = (b, i) => `<li class="branch reveal" id="${b.id}">
        <p class="label">0${i + 1} · ${b.kind}</p>
        <h3><a href="${b.slug}.html">${b.place}</a></h3>
        <p class="branch-name">${b.name}</p>
        <p class="branch-addr">${addr(b)}</p>
        <p class="branch-hours">${b.hours}</p>
        <div class="branch-acts">
          <a class="btn" href="tel:${b.phone}">${ICON.phone}<span>Call ${b.phoneShow}</span></a>
          <a class="btn ghost" href="${wa(b)}" target="_blank" rel="noopener">${ICON.wa}<span>WhatsApp us</span></a>
          <a class="link" href="${b.map}" target="_blank" rel="noopener">${ICON.pin}<span>Get directions</span></a>
        </div>
      </li>`;

/* ---------------- HOME ---------------- */
page("index.html", {
  title: "RR Lifeora Multispeciality Hospital, Madurai · Open 24×7",
  extra: `<script type="importmap">{"imports":{"three":"./assets/js/vendor/three.module.min.js"}}</script>\n<link rel="modulepreload" href="assets/js/vendor/three.module.min.js">`,
  desc: "Multispeciality hospital in Samayanallur, Madurai, open day and night, with clinics in New Vilangudi and HMS Colony. 26 doctors across 11 departments.",
}, `
<section class="hero" aria-labelledby="hero-h">
  <div class="hero-stage" aria-hidden="true">
    <canvas class="hero-gl"></canvas>
    <img class="hero-still" src="assets/img/hero-hands.webp" srcset="assets/img/hero-hands-800.webp 800w, assets/img/hero-hands.webp 1600w" sizes="(max-width: 760px) 120vw, 92vw" alt="" width="1600" height="1600" fetchpriority="high">
  </div>
  <div class="wrap hero-copy">
    <p class="label" data-enter style="--d:0">RR Lifeora Multispeciality Hospital · Madurai</p>
    <h1 id="hero-h" data-enter style="--d:1">Your health,<br><em>held with care.</em></h1>
    <p class="hero-ta" lang="ta" data-enter style="--d:2">உங்கள் ஆரோக்கியம்… எங்கள் முன்னுரிமை!</p>
    <p class="hero-fact" data-enter style="--d:3">Open 24×7 at Samayanallur · <a href="tel:${main.phone}">${main.phoneShow}</a></p>
  </div>
  <a class="scroll-cue" href="#first" aria-label="Scroll to read more">Scroll</a>
</section>

<section class="screen statement" id="first">
  <div class="wrap narrow">
    <p class="label reveal">Your health concern. Our responsibility.</p>
    <h2 class="reveal">When someone you love is unwell, the hardest part is knowing what to do next.</h2>
    <p class="lead reveal">We listen, examine, and explain the next step in plain words, whether it is a simple prescription or a decision about specialist treatment.</p>
    <p class="reveal"><a class="link big" href="tel:${main.phone}">${ICON.phone}<span>Call us · ${main.phoneShow}</span></a></p>
  </div>
</section>

<section class="screen" aria-labelledby="care-h">
  <div class="wrap">
    <p class="label reveal">How we can help</p>
    <h2 id="care-h" class="reveal">Six reasons people walk through our doors</h2>
    <ol class="topics">
      ${care.map((c) => `<li class="reveal"><a href="services.html#${c.id}"><h3>${c.title}</h3><p>${c.short}</p><span class="topic-go">${ICON.arrow}</span></a></li>`).join("\n      ")}
    </ol>
    <p class="reveal more"><a class="link" href="services.html">Read how each one works ${ICON.arrow}</a></p>
  </div>
</section>

<section class="screen" aria-labelledby="always-h">
  <div class="wrap split">
    <div class="gap">
      <p class="label reveal">Multispeciality care, available 24×7</p>
      <h2 id="always-h" class="reveal">One team, from the first visit to the last follow-up</h2>
      <p class="lead reveal">Emergency help, specialist opinions, surgery and the follow-up afterwards, for you and your family, close to home.</p>
      <ul class="tags reveal"><li>Seamless care</li><li>Expert doctors</li><li>Comprehensive care</li><li>Patient-centred care</li><li>Personalised approach</li><li>Modern technology</li></ul>
      <p class="reveal"><a class="link" href="about.html">More about us ${ICON.arrow}</a></p>
    </div>
    <figure class="photo tall reveal"><img src="assets/img/gallery/hms-waiting.webp" alt="Bright waiting hall at the HMS Colony speciality clinic" width="583" height="1036" loading="lazy"></figure>
  </div>
</section>

<section class="screen numbers" aria-labelledby="num-h">
  <div class="wrap">
    <h2 id="num-h" class="visually-hidden">RR Lifeora in numbers</h2>
    <ul class="figures">
      <li class="reveal"><b>24×7</b><span>emergency and hospital care</span></li>
      <li class="reveal"><b>11</b><span>departments under one roof</span></li>
      <li class="reveal"><b>26</b><span>doctors and specialists</span></li>
      <li class="reveal"><b>3K+</b><span>patient reviews</span></li>
      <li class="reveal"><b>3</b><span>locations across Madurai</span></li>
    </ul>
  </div>
</section>

<section class="screen" aria-labelledby="why-h">
  <div class="wrap">
    <p class="label reveal">Why choose RR Lifeora</p>
    <h2 id="why-h" class="reveal">Compassion, expertise and responsibility</h2>
    <p class="lead reveal">Good care is more than a diagnosis. It is being listened to, being told clearly what is happening, and feeling at ease while you get better.</p>
    <ol class="steps five-up">
      <li class="reveal"><h3>Experienced medical professionals</h3><p>Doctors, nurses and staff focused on doing right by every patient.</p></li>
      <li class="reveal"><h3>24×7 healthcare support</h3><p>Medical help and emergency support around the clock.</p></li>
      <li class="reveal"><h3>Comprehensive multispeciality care</h3><p>Specialists working together on what you need.</p></li>
      <li class="reveal"><h3>Patient-centred approach</h3><p>Your comfort, safety and well-being come first.</p></li>
      <li class="reveal"><h3>Modern medical facilities</h3><p>Equipment that supports accurate diagnosis and effective treatment.</p></li>
    </ol>
  </div>
</section>

<section class="journey" aria-labelledby="journey-h">
  <div class="journey-track">
    <div class="journey-sticky">
      <div class="wrap">
        <p class="label">Your healthcare journey</p>
        <h2 id="journey-h">From concern to recovery, we stay with you</h2>
        <ol class="journey-steps">
          <li><b>01</b><h3>You share your concern</h3><p>Tell us your symptoms and worries, so we know how to help.</p></li>
          <li><b>02</b><h3>We understand your need</h3><p>We listen carefully and learn about your health and situation.</p></li>
          <li><b>03</b><h3>We guide you to the right care</h3><p>The right specialist, service and treatment path for you.</p></li>
          <li><b>04</b><h3>Diagnosis and treatment</h3><p>An accurate diagnosis and a plan built around you.</p></li>
          <li><b>05</b><h3>Recovery and support</h3><p>Guidance and reassurance while you recover.</p></li>
          <li><b>06</b><h3>Follow-up care</h3><p>Regular reviews that keep you well for the long term.</p></li>
        </ol>
        <div class="journey-bar" aria-hidden="true"><i></i></div>
        <p class="journey-end">We're with you at every stage. <a class="link" href="doctors.html">Start with the right doctor ${ICON.arrow}</a></p>
      </div>
    </div>
  </div>
</section>

<section class="screen" aria-labelledby="docs-h">
  <div class="wrap">
    <p class="label reveal">Meet our doctors</p>
    <h2 id="docs-h" class="reveal">Experienced doctors. Personal care.</h2>
    <p class="lead reveal">26 doctors across medicine, surgery, women's and children's health and specialist care. Find the one who fits your need.</p>
    <ul class="faces reveal">
      ${doctors.filter((d) => !d.noPhoto).slice(0, 12).map((d) => `<li><a href="doctors.html#${d.id}"><img src="assets/img/doctors/${d.id}.webp" alt="${esc(d.name)}, ${esc(d.role)}" width="440" height="550" loading="lazy"></a></li>`).join("")}
    </ul>
    <p class="reveal"><a class="link" href="doctors.html">Find a doctor ${ICON.arrow}</a></p>
  </div>
</section>

<section class="screen statement" aria-labelledby="comfort-h">
  <div class="wrap narrow">
    <p class="label reveal">Patient care</p>
    <h2 id="comfort-h" class="reveal">Your comfort. <em>Our priority.</em></h2>
    <p class="lead reveal">From registration and consultation to treatment, recovery and follow-up, we work to make every step easier, clearer and more comfortable.</p>
    <p class="lead reveal">Every patient is treated with <strong>respect, compassion and individual attention.</strong></p>
  </div>
</section>

<section class="screen" aria-labelledby="where-h">
  <div class="wrap">
    <p class="label reveal">Our network</p>
    <h2 id="where-h" class="reveal">Three places to find us in Madurai</h2>
    <ul class="branches">
      ${branches.map(branchCard).join("\n      ")}
    </ul>
  </div>
</section>

<section class="screen statement" aria-labelledby="book-h">
  <div class="wrap narrow">
    <p class="label reveal">Book your appointment</p>
    <h2 id="book-h" class="reveal">Take the first step towards better health</h2>
    <p class="lead reveal">Don't wait when your health needs attention. Choose a branch and a specialist, and our reception team will call you to confirm.</p>
    <div class="acts reveal"><a class="btn" href="book.html">Book an appointment ${ICON.arrow}</a><a class="btn ghost" href="tel:${main.phone}">${ICON.phone}<span>Call for help</span></a></div>
  </div>
</section>
`, [["services.html", "How we help", "Six kinds of care"], ["departments.html", "Departments", "11 specialities"], ["contact.html", "Contact us", "Call, WhatsApp or visit"]]);

/* ---------------- SERVICES ---------------- */
page("services.html", {
  title: "How we help · RR Lifeora Multispeciality Hospital",
  desc: "Everyday illness, diabetes, emergencies, surgery and second opinions, referred patients, and care for women and children at RR Lifeora, Madurai.",
}, `
<section class="page-open">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">How we help</p>
    <h1 data-enter style="--d:1">Care for the moments that matter</h1>
    <p class="lead" data-enter style="--d:2">Whatever brought you here, we start by listening. These are the six things people most often come to us for.</p>
  </div>
</section>
${care.map((c, i) => `<section class="screen care-row" id="${c.id}">
  <div class="wrap split${i % 2 ? " flip" : ""}">
    <div class="gap">
      <p class="label reveal">0${i + 1}</p>
      <h2 class="reveal">${c.title}</h2>
      <p class="lead reveal">${c.body}</p>
      <p class="reveal"><a class="link" href="${c.link}">See the department ${ICON.arrow}</a></p>
    </div>
    <p class="care-short reveal">${c.short}</p>
  </div>
</section>`).join("\n")}
`, [["departments.html", "Departments", "All 11 specialities"], ["doctors.html", "Find a doctor", "26 specialists"], ["book.html", "Book an appointment", "We'll call to confirm"]]);

/* ---------------- ABOUT ---------------- */
page("about.html", {
  title: "About us · RR Lifeora Multispeciality Hospital, Madurai",
  desc: "Established in 2023, RR Lifeora brings patient-centred hospital and clinic care to Madurai through three locations.",
}, `
<section class="page-open">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">About RR Lifeora</p>
    <h1 data-enter style="--d:1">Dependable healthcare, centred on you</h1>
    <p class="lead" data-enter style="--d:2">We make good healthcare easy to reach, by understanding what each patient needs and guiding them to the right care.</p>
  </div>
</section>

<section class="screen" aria-labelledby="net-h">
  <div class="wrap">
    <p class="label reveal">Our network</p>
    <h2 id="net-h" class="reveal">Healthcare across three locations</h2>
    <p class="lead reveal">A hospital and two clinics, so care is close by and continues wherever you are seen.</p>
    <ol class="steps">
      ${branches.map((b) => `<li class="reveal"><h3><a href="${b.slug}.html">${b.place}</a></h3><p><b>${b.kind}.</b> ${b.open24 ? "Open 24×7 for hospital and medical care whenever you need it." : `${b.kind === "Clinic" ? "Clinic care" : "Specialist clinic services"} from ${b.hours}.`}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

<section class="screen statement" aria-labelledby="vm-h">
  <div class="wrap narrow">
    <p class="label reveal">Vision and mission</p>
    <h2 id="vm-h" class="reveal">Care that begins with understanding</h2>
    <div class="vm">
      <div class="reveal"><h3>Vision</h3><p>To make dependable, patient-centred healthcare accessible to the communities we serve.</p></div>
      <div class="reveal"><h3>Mission</h3><p>To listen with care, assess responsibly, explain clearly and coordinate the right treatment and specialist support for every patient.</p></div>
    </div>
  </div>
</section>

<section class="screen" aria-labelledby="ap-h">
  <div class="wrap">
    <p class="label reveal">Our approach</p>
    <h2 id="ap-h" class="reveal">Listen. Assess. Explain. Coordinate.</h2>
    <ol class="steps four">
      <li class="reveal"><h3>Listen</h3><p>We take time to understand your concerns, needs and story.</p></li>
      <li class="reveal"><h3>Assess</h3><p>Careful, responsible examination to find what you really need.</p></li>
      <li class="reveal"><h3>Explain</h3><p>Clear words about your health and your treatment options.</p></li>
      <li class="reveal"><h3>Coordinate</h3><p>The right treatment and specialists, arranged around you.</p></li>
    </ol>
  </div>
</section>

<section class="screen" aria-labelledby="ex-h">
  <div class="wrap">
    <p class="label reveal">What you can expect</p>
    <h2 id="ex-h" class="reveal">Six promises we keep</h2>
    <ul class="grid3">
      <li class="reveal"><h3>Compassionate care</h3><p>Kindness, dignity and real attention throughout your care.</p></li>
      <li class="reveal"><h3>Expert medical care</h3><p>A team of specialists who work together on your behalf.</p></li>
      <li class="reveal"><h3>Multispeciality services</h3><p>Many specialities under one trusted hospital.</p></li>
      <li class="reveal"><h3>24×7 support</h3><p>Dependable medical help, day or night.</p></li>
      <li class="reveal"><h3>Clear guidance</h3><p>Options and next steps explained, so you decide with confidence.</p></li>
      <li class="reveal"><h3>Patient-focused approach</h3><p>Your comfort, concerns and needs at the centre of everything.</p></li>
    </ul>
  </div>
</section>

<section class="screen statement" aria-labelledby="est-h">
  <div class="wrap narrow">
    <p class="label reveal">Established in 2023</p>
    <h2 id="est-h" class="reveal">Dependable care. <em>Every patient.</em></h2>
    <ul class="pillars reveal"><li><b>Patient first</b> Your health and well-being come first.</li><li><b>Quality care</b> High standards of safety and medicine.</li><li><b>Expert team</b> Experienced, dedicated professionals.</li><li><b>Advanced facilities</b> Modern equipment for better care.</li></ul>
    <p class="lead reveal">Together, we build a healthier tomorrow.</p>
  </div>
</section>
`, [["doctors.html", "Our doctors", "Meet the team"], ["facilities.html", "Facilities", "ICU to pharmacy"], ["contact.html", "Visit us", "Three locations"]]);

/* ---------------- DEPARTMENTS ---------------- */
page("departments.html", {
  title: "Departments · RR Lifeora Multispeciality Hospital",
  desc: "11 departments at RR Lifeora, Madurai: general medicine and diabetology, orthopaedics, surgery, obstetrics and gynaecology, paediatrics, cardiology, neurology, nephrology, gastroenterology, emergency care and laboratory.",
}, `
<section class="page-open">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Our departments</p>
    <h1 data-enter style="--d:1">Specialist care, close to you</h1>
    <p class="lead" data-enter style="--d:2">Eleven departments that work as one, so you get specialist care without being passed around.</p>
  </div>
</section>
<section class="list-screen" aria-label="All departments">
  <div class="wrap">
    <ol class="depts">
      ${departments.map((d, i) => `<li class="reveal" id="${d.id}">
        <span class="dept-n">${String(i + 1).padStart(2, "0")}</span>
        <div><h2>${d.name}</h2><p>${d.text}</p><ul class="tags">${d.tags.map((t) => `<li>${t}</li>`).join("")}</ul></div>
        <a class="link" href="book.html?service=${encodeURIComponent(d.service)}">Book ${ICON.arrow}</a>
      </li>`).join("\n      ")}
    </ol>
  </div>
</section>
<section class="screen statement">
  <div class="wrap narrow">
    <p class="label reveal">We're here to help</p>
    <h2 class="reveal">Not sure which department you need?</h2>
    <p class="lead reveal">Call the branch nearest you. We'll ask a few questions and point you to the right doctor.</p>
    <div class="acts reveal"><a class="btn" href="book.html">Book an appointment ${ICON.arrow}</a><a class="btn ghost" href="contact.html">Contact us</a></div>
  </div>
</section>
`, [["doctors.html", "Find a doctor", "By speciality"], ["facilities.html", "Facilities", "What's inside"], ["services.html", "How we help", "Six kinds of care"]]);

/* ---------------- DOCTORS ---------------- */
const groups = [...new Set(doctors.map((d) => d.group))];
page("doctors.html", {
  title: "Our doctors · RR Lifeora Multispeciality Hospital",
  desc: "Meet the 26 doctors and specialists at RR Lifeora, Madurai: physicians, surgeons, gynaecologists, paediatricians, cardiologist, nephrologist, oncologist and more.",
}, `
<section class="page-open short">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Our doctors</p>
    <h1 data-enter style="--d:1">The people who will look after you</h1>
    <p class="lead" data-enter style="--d:2">Choose a speciality, then book with the doctor you'd like to see.</p>
  </div>
</section>
<section class="list-screen" aria-label="All doctors">
  <div class="wrap">
    <div class="chips" role="group" aria-label="Filter doctors">
      <button type="button" class="chip" aria-pressed="true" data-filter="all">All</button>
      ${groups.map((g) => `<button type="button" class="chip" aria-pressed="false" data-filter="${esc(g)}">${esc(g)}</button>`).join("\n      ")}
    </div>
    <ul class="docs" data-filterable>
      ${doctors.map((d) => docCard(d).replace('<li class="doc', `<li id="${d.id}" class="doc`)).join("\n      ")}
    </ul>
  </div>
</section>
`, [["departments.html", "Departments", "11 specialities"], ["book.html", "Book an appointment", "We'll call to confirm"], ["contact.html", "Contact us", "Three branches"]]);

/* ---------------- FACILITIES ---------------- */
page("facilities.html", {
  title: "Facilities · RR Lifeora Multispeciality Hospital",
  desc: "ICU, operation theatre, inpatient wards, day care, 24×7 emergency, outpatient department, laboratory and scans, plus nine support teams at RR Lifeora, Madurai.",
}, `
<section class="page-open">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Our facilities</p>
    <h1 data-enter style="--d:1">Built around you, from the first visit to the ward</h1>
    <p class="lead" data-enter style="--d:2">Safe, comfortable and efficient spaces, so you get the right support at every step of treatment.</p>
  </div>
</section>
<section class="screen" aria-labelledby="pc-h">
  <div class="wrap">
    <p class="label reveal">Patient care</p>
    <h2 id="pc-h" class="reveal">Care designed around you</h2>
    <ol class="fac">
      ${facilities.map((f) => `<li class="reveal"><h3>${f.name}</h3><p>${f.text}</p><span class="fac-tag">${f.tag}</span></li>`).join("\n      ")}
    </ol>
  </div>
</section>
<section class="screen" aria-labelledby="sp-h">
  <div class="wrap">
    <p class="label reveal">Administrative and support · 9 essential services</p>
    <h2 id="sp-h" class="reveal">The teams behind smooth care</h2>
    <p class="lead reveal">Working behind the scenes on efficient operations, patient services, safety and comfort.</p>
    <ol class="support">
      ${support.map((s) => `<li class="reveal"><h3>${s.name}</h3><p>${s.text}</p><ul class="tags small">${s.tags.map((t) => `<li>${t}</li>`).join("")}</ul></li>`).join("\n      ")}
    </ol>
  </div>
</section>
<section class="screen" aria-labelledby="val-h">
  <div class="wrap">
    <p class="label reveal">What guides us</p>
    <h2 id="val-h" class="reveal">Our values</h2>
    <p class="lead reveal">How we care for patients, support their families and work together every day.</p>
    <ul class="grid3">
      <li class="reveal"><h3>Compassion and respect</h3><p>Kindness, dignity and understanding for every patient.</p></li>
      <li class="reveal"><h3>Clear communication</h3><p>Medical information and choices explained simply.</p></li>
      <li class="reveal"><h3>Patient-centred care</h3><p>Your needs understood, your decisions supported.</p></li>
      <li class="reveal"><h3>Professional integrity</h3><p>Responsible, ethical and confidential, always.</p></li>
      <li class="reveal"><h3>Teamwork and responsibility</h3><p>Working together on care that is joined up.</p></li>
    </ul>
  </div>
</section>
<section class="screen statement">
  <div class="wrap narrow">
    <p class="label reveal">We're here to help</p>
    <h2 class="reveal">Need to know if we can help?</h2>
    <p class="lead reveal">Ask us about facilities, departments and appointments.</p>
    <div class="acts reveal"><a class="btn" href="book.html">Book an appointment ${ICON.arrow}</a><a class="btn ghost" href="contact.html">Contact us</a></div>
  </div>
</section>
`, [["gallery.html", "Gallery", "See our clinics"], ["departments.html", "Departments", "11 specialities"], ["contact.html", "Contact us", "Three branches"]]);

/* ---------------- GALLERY ---------------- */
page("gallery.html", {
  title: "Gallery · RR Lifeora Hospitals",
  desc: "Photographs of the RR Lifeora clinics in New Vilangudi and HMS Colony, Madurai.",
}, `
<section class="page-open short">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Gallery</p>
    <h1 data-enter style="--d:1">Step inside</h1>
    <p class="lead" data-enter style="--d:2">A look around our clinics before you visit. Questions? Call <a href="tel:${main.phone}">${main.phoneShow}</a>.</p>
  </div>
</section>
<section class="list-screen" aria-label="Photographs">
  <div class="wrap">
    <div class="chips" role="group" aria-label="Filter photographs">
      <button type="button" class="chip" aria-pressed="true" data-filter="all">All</button>
      <button type="button" class="chip" aria-pressed="false" data-filter="vilangudi">New Vilangudi clinic</button>
      <button type="button" class="chip" aria-pressed="false" data-filter="hms">HMS Colony speciality clinic</button>
    </div>
    <ul class="masonry" data-filterable>
      ${gallery.map((g) => `<li data-group="${g.g}" class="reveal"><a href="assets/img/gallery/${g.src}.webp" data-lightbox="gallery" data-w="${g.w}" data-h="${g.h}"><img src="assets/img/gallery/${g.src}.webp" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}" loading="lazy"></a></li>`).join("\n      ")}
    </ul>
  </div>
</section>
`, [["facilities.html", "Facilities", "What each room is for"], ["vilangudi.html", "New Vilangudi clinic", "Hours and directions"], ["hms-colony.html", "HMS Colony clinic", "Hours and directions"]]);

/* ---------------- CONTACT ---------------- */
page("contact.html", {
  title: "Contact us · RR Lifeora Hospitals, Madurai",
  desc: "Call, WhatsApp or visit RR Lifeora: Samayanallur hospital (24×7) 81484 28978, New Vilangudi clinic 77088 80338, HMS Colony speciality clinic 86678 54267.",
}, `
<section class="page-open short">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Contact us</p>
    <h1 data-enter style="--d:1">Talk to the branch nearest you</h1>
    <p class="lead" data-enter style="--d:2">For appointments, department questions and what each branch offers. For an emergency, call Samayanallur any time.</p>
  </div>
</section>
<section class="list-screen" aria-label="Branches">
  <div class="wrap">
    <ul class="branches tall">
      ${branches.map(branchCard).join("\n      ")}
    </ul>
    <p class="mail-line reveal">Prefer email? <a href="mailto:${site.email}">${site.email}</a></p>
  </div>
</section>
<section class="screen statement">
  <div class="wrap narrow">
    <p class="label reveal">Need assistance?</p>
    <h2 class="reveal">We're here to help you</h2>
    <p class="lead reveal">Book online and our reception team will call you back to confirm.</p>
    <div class="acts reveal"><a class="btn" href="book.html">Book an appointment ${ICON.arrow}</a></div>
  </div>
</section>
`, [["samayanallur.html", "Samayanallur hospital", "Open 24×7"], ["vilangudi.html", "New Vilangudi clinic", "9 AM – 9 PM"], ["hms-colony.html", "HMS Colony clinic", "9 AM – 9 PM"]]);

/* ---------------- BRANCH PAGES ---------------- */
branches.forEach((b, i) => {
  const pics = b.gallery ? gallery.filter((g) => g.g === b.gallery).slice(0, 3) : [];
  const others = branches.filter((x) => x !== b);
  page(`${b.slug}.html`, {
    title: `${b.name}, ${b.place} · ${b.hoursShort}`,
    desc: `${b.name}, ${addr(b)}. ${b.hours}. Call ${b.phoneShow}.`,
  }, `
<section class="page-open">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">${b.kind}${b.code ? ` · ${b.code}` : ""}</p>
    <h1 data-enter style="--d:1">${b.place}</h1>
    <p class="lead" data-enter style="--d:2">${b.note}</p>
    <div class="acts" data-enter style="--d:3"><a class="btn" href="tel:${b.phone}">${ICON.phone}<span>Call ${b.phoneShow}</span></a><a class="btn ghost" href="${wa(b)}" target="_blank" rel="noopener">${ICON.wa}<span>WhatsApp us</span></a></div>
  </div>
</section>
<section class="screen" aria-labelledby="vis-h">
  <div class="wrap split">
    <div class="gap">
      <p class="label reveal">Visit</p>
      <h2 id="vis-h" class="reveal">${b.name}</h2>
      <p class="lead reveal">${addr(b)}${b.landmark ? `<br><span class="muted">${b.landmark}</span>` : ""}</p>
      <p class="reveal"><b>${b.hours}</b></p>
      <ul class="tags reveal">${b.lines.map((l) => `<li>${l}</li>`).join("")}</ul>
      <p class="reveal"><a class="link" href="${b.map}" target="_blank" rel="noopener">${ICON.pin}<span>Get directions</span></a></p>
    </div>
    <div class="map reveal"><iframe src="${b.embed}" title="Map of ${esc(b.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
  </div>
</section>
${pics.length ? `<section class="screen" aria-label="Photographs of ${esc(b.place)}">
  <div class="wrap">
    <ul class="trio-photos">${pics.map((g) => `<li class="reveal"><a href="assets/img/gallery/${g.src}.webp" data-lightbox="branch" data-w="${g.w}" data-h="${g.h}"><img src="assets/img/gallery/${g.src}.webp" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}" loading="lazy"></a></li>`).join("")}</ul>
    <p class="reveal more"><a class="link" href="gallery.html">See all photographs ${ICON.arrow}</a></p>
  </div>
</section>` : ""}
`, [["book.html", "Book an appointment", `At ${b.place}`], ...others.map((o) => [`${o.slug}.html`, o.place, o.hoursShort])]);
});

/* ---------------- BOOK ---------------- */
page("book.html", {
  title: "Book an appointment · RR Lifeora Hospitals",
  desc: "Request an appointment at RR Lifeora in Samayanallur, New Vilangudi or HMS Colony, Madurai. Our reception team will call you to confirm.",
}, `
<section class="page-open short">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Book an appointment</p>
    <h1 data-enter style="--d:1">Tell us when, we'll do the rest</h1>
    <p class="lead" data-enter style="--d:2">Pick a branch and a service. Our reception team will call you to confirm the time.</p>
  </div>
</section>
<section class="list-screen" aria-label="Appointment request">
  <div class="wrap narrow">
    <form class="book" novalidate data-endpoint="${esc(site.formEndpoint)}">
      <div class="hp" aria-hidden="true"><label for="f-website">Leave this empty</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
      <div class="field"><label for="f-name">Name <span aria-hidden="true">*</span></label><input id="f-name" name="name" autocomplete="name" required placeholder="Your full name"><p class="err" id="e-name"></p></div>
      <div class="field"><label for="f-phone">Phone number <span aria-hidden="true">*</span></label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="10-digit mobile number" pattern="[0-9 +()-]{10,15}"><p class="err" id="e-phone"></p></div>
      <div class="field"><label for="f-branch">Branch <span aria-hidden="true">*</span></label><select id="f-branch" name="branch" required><option value="">Select a branch</option>${branches.map((b) => `<option value="${b.id}">${b.id === "samayanallur" ? "Oormetchikulam / Samayanallur" : b.id === "vilangudi" ? "New Vilangudi" : "HMS Colony, Theni Main Road, Viratipatthu"}</option>`).join("")}</select><p class="err" id="e-branch"></p></div>
      <div class="field"><label for="f-service">Service <span aria-hidden="true">*</span></label><select id="f-service" name="service" required><option value="">Select a service</option>${services.map((s) => `<option>${esc(s)}</option>`).join("")}</select><p class="err" id="e-service"></p></div>
      <div class="field"><label for="f-doctor">Doctor <span class="opt">(optional)</span></label><select id="f-doctor" name="doctor"><option value="">Any available doctor</option>${doctors.map((d) => `<option value="${esc(d.formName || d.name)}" data-service="${esc(d.service)}">${esc(d.name)} · ${esc(d.role)}</option>`).join("")}</select></div>
      <div class="field"><label for="f-date">Preferred date <span class="opt">(optional)</span></label><input id="f-date" name="date" type="date"></div>
      <div class="field"><label for="f-email">Email <span class="opt">(optional)</span></label><input id="f-email" name="email" type="email" autocomplete="email" placeholder="you@email.com"></div>
      <div class="field full"><label for="f-notes">Anything we should know? <span class="opt">(optional)</span></label><textarea id="f-notes" name="notes" rows="4" placeholder="Symptoms, referral, preferred time"></textarea></div>
      <div class="full book-foot">
        <button class="btn" type="submit">Send request ${ICON.arrow}</button>
        <p class="small">Your request goes straight to our reception team. Sending it does not confirm the appointment; reception will call you to confirm. See our <a href="privacy.html">privacy note</a>.</p>
        <p class="ok" role="status" aria-live="polite"></p>
      </div>
    </form>
  </div>
</section>
<script>window.RR_BRANCHES=${JSON.stringify(Object.fromEntries(branches.map((b) => [b.id, { phone: b.phone.replace("+", ""), name: b.name }])))};</script>
`, [["doctors.html", "Find a doctor", "Before you book"], ["contact.html", "Call instead", "Three branches"], ["departments.html", "Departments", "11 specialities"]]);

/* ---------------- PRIVACY ---------------- */
page("privacy.html", {
  title: "Privacy note · RR Lifeora Hospitals",
  desc: "How RR Lifeora Hospitals handles the details you share when you request an appointment.",
}, `
<section class="page-open short">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">Privacy</p>
    <h1 data-enter style="--d:1">Your details stay with us</h1>
  </div>
</section>
<section class="list-screen">
  <div class="wrap narrow prose">
    <h2>What we collect</h2>
    <p>When you request an appointment, you share your name, phone number, chosen branch, service and, if you choose, your email, a preferred date and notes about your health.</p>
    <h2>How it reaches us</h2>
    <p>Your request is saved in a private Google Sheet that only our hospital staff can open. Google stores it under its own security and privacy terms. If you choose to message us on WhatsApp instead, WhatsApp's own privacy terms apply to that message.</p>
    <h2>How we use it</h2>
    <p>Only to contact you about your appointment and your care. We do not sell or share your details for marketing.</p>
    <h2>How long we keep it</h2>
    <p>Messages are kept as long as needed for your care and to meet medical record-keeping rules, then deleted.</p>
    <h2>Your choices</h2>
    <p>You can ask us to see, correct or delete what you sent by calling any branch or writing to <a href="mailto:${site.email}">${site.email}</a>.</p>
    <h2>This website</h2>
    <p>The site uses no tracking cookies. Fonts are loaded from Google Fonts and maps from Google Maps, which receive your IP address when those load.</p>
  </div>
</section>
`, [["book.html", "Book an appointment", "Back to the form"], ["contact.html", "Contact us", "Questions"], ["index.html", "Home", "Start again"]]);

/* ---------------- 404 ---------------- */
page("404.html", { title: "Page not found · RR Lifeora Hospitals", desc: "This page has moved." }, `
<section class="page-open">
  <div class="wrap narrow">
    <p class="label" data-enter style="--d:0">404</p>
    <h1 data-enter style="--d:1">This page has moved</h1>
    <p class="lead" data-enter style="--d:2">Our website has a new home. Everything is still here, just organised more simply.</p>
  </div>
</section>`, [["index.html", "Home", "Start here"], ["doctors.html", "Doctors", "Find a doctor"], ["contact.html", "Contact us", "Call any branch"]]);

/* ---------------- SEO files ---------------- */
const pages = ["", "about", "services", "departments", "doctors", "facilities", "gallery", "contact", "book", "samayanallur", "vilangudi", "hms-colony", "privacy"];
writeFileSync(new URL("sitemap.xml", OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${site.domain}/${p}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(new URL("robots.txt", OUT), `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
writeFileSync(new URL("llms.txt", OUT), `# ${site.name}\n\n> Multispeciality hospital in Madurai, Tamil Nadu, established ${site.founded}. Main hospital open 24×7 at Samayanallur, plus two clinics.\n\n## Locations\n${branches.map((b) => `- ${b.name} (${b.kind}), ${addr(b)}. ${b.hours}. Phone ${b.phoneShow}.`).join("\n")}\n\n## Departments\n${departments.map((d) => `- ${d.name}: ${d.text}`).join("\n")}\n\n## Doctors\n${doctors.map((d) => `- ${d.name}, ${d.deg}: ${d.role}`).join("\n")}\n\n## Pages\n${pages.map((p) => `- ${site.domain}/${p}`).join("\n")}\n`);
// Old WordPress addresses → new pages (Cloudflare Workers static assets _redirects)
writeFileSync(new URL("_redirects", OUT), [
  ["/rrs/", "/"], ["/rrs/aboutus/", "/about"], ["/aboutus", "/about"], ["/rrs/doctors/", "/doctors"], ["/rrs/our-gallery/", "/gallery"], ["/our-gallery", "/gallery"],
  ["/rrs/facilities/", "/facilities"], ["/rrs/departments/", "/departments"], ["/rrs/contact-us/", "/contact"], ["/contact-us", "/contact"], ["/rrs/contact/", "/contact"],
  ["/rrs/book-an-appointment/", "/book"], ["/book-an-appointment", "/book"], ["/rrs/services/", "/services"], ["/rrs/rr1-vilangudi/", "/vilangudi"], ["/rr1-vilangudi", "/vilangudi"],
  ["/rrs/doctors-post/dr-v-shanmuganathan/", "/doctors#shanmuganathan"], ["/rrs/find-a-location/", "/contact"], ["/find-a-location", "/contact"],
].map(([a, b]) => `${a} ${b} 301`).join("\n") + "\n");
console.log("built", pages.length + 1, "pages");
