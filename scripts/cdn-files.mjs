// Which file on this machine a cdn.copypasteui.dev link is uploaded from. Links come from the registry, which anyone can
// propose changes to, so only a plain image or video path under apps/web/public/ is accepted.
import fs from "node:fs";
import path from "node:path";

export const CDN = "https://cdn.copypasteui.dev/";
// Where a CDN path comes from when it isn't under apps/web/public/.
const SOURCES = { "og/site.png": "brand/social/og-default-1200x630.png" };
const KEY_RE = /^(?:[a-z0-9][a-z0-9_-]*\/)*[a-z0-9][a-z0-9._-]*\.(?:jpe?g|png|webp|webm|mp4)$/i;

/** `{ url, key, file }` for a CDN link; throws when it isn't a plain path or its file is really somewhere else. */
export function cdnFile(root, link) {
  const url = link.replace(/#.*$/, "");
  const key = url.startsWith(CDN) ? url.slice(CDN.length) : "";
  if (!KEY_RE.test(key)) throw new Error(`not a plain image or video link on ${CDN}: ${link}`);
  const file = path.join(root, SOURCES[key] ?? path.join("apps/web/public", key));
  if (fs.existsSync(file)) {
    const home = fs.realpathSync(path.join(root, SOURCES[key] ? "brand" : "apps/web/public"));
    if (!fs.realpathSync(file).startsWith(home + path.sep)) throw new Error(`${file} is a link to a file somewhere else`);
  }
  return { url, key, file };
}
