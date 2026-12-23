// Redraws the pictures shown when a link is shared (WhatsApp, Facebook).
// Needs Playwright and the local preview: node tools/serve.mjs 8102 &  then  node tools/share.cjs http://localhost:8102
const { chromium } = require("playwright"); const { readdirSync, mkdirSync } = require("fs"); const { join } = require("path");
const base = process.argv[2], out = join(__dirname, "../public/assets/share"); mkdirSync(out, { recursive: true });
const jobs = Object.entries({ hands: "", drop: "departments/general-medicine", bone: "departments/orthopaedics", needle: "departments/surgery", baby: "departments/obstetrics", teddy: "departments/paediatrics", heart: "departments/cardiology", brain: "departments/neurology", kidneys: "departments/nephrology", stomach: "departments/gastro", pulse: "departments/emergency", flask: "departments/laboratory", phone: "services", lamp: "about", bed: "facilities", pin: "contact", doctors: "doctors" });
for (const f of readdirSync(join(__dirname, "../public/doctors"))) jobs.push(["doctor-" + f.replace(".html", ""), "doctors/" + f.replace(".html", "")]);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all([0, 1, 2, 3].map(async () => { const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    for (let j; (j = jobs.shift());) { await p.goto(`${base}/${j[1]}`); await p.addStyleTag({ content: ".wa,.top-nav,.top-call,.burger,.acts,.crumbs,.now{display:none!important}.hero,.profile{min-height:100svh!important;padding-top:80px!important;padding-bottom:0!important}.hero h1{font-size:92px!important}.hero>.stage{width:480px!important}" }); await p.waitForTimeout(j[0].startsWith("doctor") ? 700 : 4200); await p.screenshot({ path: `${out}/${j[0]}.jpg`, type: "jpeg", quality: 80 }); } }));
  await b.close();
})();
