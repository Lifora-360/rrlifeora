# RR Lifeora Hospitals website

Plain HTML, CSS and JavaScript, no framework and no libraries. The moving 3D forms are drawn by our own small WebGL2 particle engine.

- `tools/data.mjs`: every fact on the site (branches, phones, doctors, departments, services, gallery).
- `tools/content.mjs`: words for the department pages, the "What's troubling you?" list and the Tamil page. **Clinical wording needs a doctor's approval.**
- `tools/build.mjs`: writes all pages, `sitemap.xml`, `robots.txt`, `llms.txt`, `_redirects` and `_headers` into `public/`.
- `tools/forms/build_forms.py`: sculpts the 3D forms (heart, brain, hands and so on) into `public/assets/forms/`.
- `tools/share.cjs`: redraws the pictures shown when a link is shared.
- `public/`: the finished site (committed, so hosting needs no build step).
- `apps-script/`: the Google Sheet receiver for the booking form.

```
node tools/build.mjs          # after editing data, words or templates
node tools/serve.mjs 8080     # look at it locally
```

## How the look works
- A section's `data-sky="night|dawn|day"` sets the colours of the whole page while that section is on screen.
- `<div class="stage" data-form="heart"></div>` makes the light take that shape inside the box.
- Doctor portraits on the site are the cut-outs in `public/assets/img/cut/` (400 × 480, transparent). A new doctor needs one there and the original in `public/assets/img/doctors/`.

## Hosting
- **Preview:** Vercel, deployed from `public/` on every push to `main` (`vercel.json`). GitHub Pages also works via `.github/workflows/pages.yml` once Pages is set to "GitHub Actions" in repo settings.
- **Live:** Cloudflare Workers static assets (`wrangler.jsonc`). Connect this repo in Cloudflare › Workers & Pages › Create › Import a repository, with build command empty and deploy command `npx wrangler deploy`. Then add the custom domain rrlifeorahospitals.com.

`public/_redirects` sends old WordPress links (`/rrs/...`) to the new pages on Cloudflare.

Developed by Dr Prakash.
