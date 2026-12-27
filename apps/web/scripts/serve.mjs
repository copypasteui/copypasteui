// Serves the static export (out/) the way static hosts do: /components → components.html.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".xml": "application/xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

/** Reads a Cloudflare `_headers` file: a path (`*` matches anything), then its indented `Name: value` lines. */
export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      const pattern = line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&");
      rules.push({ path: new RegExp(`^${pattern.replace(/\*/g, ".*")}$`), headers: [] });
    } else {
      const at = line.indexOf(":");
      rules.at(-1).headers.push([line.slice(0, at).trim().toLowerCase(), line.slice(at + 1).trim()]);
    }
  }
  return rules;
}

/** Every rule that matches applies. Like Cloudflare, a header set by two rules is sent with both values. */
function headersFor(rules, pathname) {
  const out = {};
  for (const rule of rules)
    if (rule.path.test(pathname)) for (const [name, value] of rule.headers) out[name] = out[name] ? `${out[name]}, ${value}` : value;
  return out;
}

export function serveStatic(rootDir, port) {
  const root = path.resolve(rootDir);
  const headersFile = path.join(root, "_headers");
  // The live site's own headers, so the tests run against the same security policy visitors get.
  const rules = fs.existsSync(headersFile) ? parseHeaders(fs.readFileSync(headersFile, "utf8")) : [];
  const server = http.createServer((req, res) => {
    let url;
    try {
      url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      return res.writeHead(400).end();
    }
    const base = path.join(root, path.normalize(url).replace(/^(\.\.[/\\])+/, ""));
    const file = [base, `${base}.html`, path.join(base, "index.html")].find(
      (f) => f.startsWith(root + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile(),
    );
    const headers = headersFor(rules, url);
    if (!file) {
      res.writeHead(404, { ...headers, "content-type": "text/html" });
      return fs.createReadStream(path.join(root, "404.html")).pipe(res);
    }
    res.writeHead(200, { ...headers, "content-type": types[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(port, "localhost", () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4173);
  serveStatic(process.argv[2] ?? "out", port).then(() => console.log(`Serving on http://localhost:${port}`));
}
