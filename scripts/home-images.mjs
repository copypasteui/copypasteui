// The homepage's artwork links, from the picks the page renders (apps/web/src/lib/home.json). Shared by upload-images.mjs
// and check-images.mjs, so a picture the homepage needs can't be forgotten.
import fs from "node:fs";

const home = JSON.parse(fs.readFileSync(new URL("../apps/web/src/lib/home.json", import.meta.url), "utf8"));
const names = (kind, items) => items.map((x) => `${kind}-${x.slug}`);

export const homeImages = [
  ...names("template", [...home.stage, ...home.picks]),
  ...names("theme", home.themes),
  ...names("section", home.sections),
].map((name) => `https://cdn.copypasteui.dev/thumbs/home/${name}.webp`);
