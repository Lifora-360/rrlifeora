# RR Lifeora Hospitals website

Plain HTML, CSS and JavaScript (three.js for the 3D hands on the home page). No framework.

- `tools/data.mjs` – every fact on the site: branches, phones, doctors, departments, services, gallery.
- `tools/build.mjs` – writes all pages, `sitemap.xml`, `robots.txt`, `llms.txt` and `_redirects` into `public/`.
- `public/` – the finished site (committed, so hosting needs no build step).
- `apps-script/` – the Google Sheet receiver for the booking form.

Build after editing data or templates:

```
node tools/build.mjs
```

## Hosting
- **Preview:** Vercel, deployed from `public/` on every push to `main` (`vercel.json`). GitHub Pages also works via `.github/workflows/pages.yml` once Pages is set to "GitHub Actions" in repo settings.
- **Live:** Cloudflare Workers static assets (`wrangler.jsonc`). Connect this repo in Cloudflare › Workers & Pages › Create › Import a repository, with build command empty and deploy command `npx wrangler deploy`. Then add the custom domain rrlifeorahospitals.com.

`public/_redirects` sends old WordPress links (`/rrs/...`) to the new pages on Cloudflare.

Developed by Dr Prakash.
