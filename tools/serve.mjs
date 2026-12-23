// Local preview that behaves like the live host (clean addresses, 404 page).  node tools/serve.mjs [port]
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { extname, normalize } from "node:path"; import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../public", import.meta.url)), port = +process.argv[2] || 8080;
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
createServer(async (q, s) => {
  let p = normalize(decodeURIComponent(q.url.split("?")[0])); if (p === "/") p = "/index"; const f = extname(p) ? p : p + ".html";
  try { const b = await readFile(root + f); s.writeHead(200, { "content-type": T[extname(f)] || "application/octet-stream" }).end(b); }
  catch { s.writeHead(404, { "content-type": T[".html"] }).end(await readFile(root + "/404.html")); }
}).listen(port, () => console.log(`http://localhost:${port}`));
