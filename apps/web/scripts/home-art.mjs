#!/usr/bin/env node
// Shoots the homepage's artwork: templates, themes and single sections at a size that stays sharp when shown large.
// A maintainer's tool, like screenshots.mjs: writes WebP files to public/thumbs/home/ (gitignored), to upload to
// cdn.copypasteui.dev/thumbs/home/. Run after `next build`.
//
//   node scripts/home-art.mjs                everything
//   node scripts/home-art.mjs --only theme   only names containing "theme"
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { serveStatic } from "./serve.mjs";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(WEB, "public/thumbs/home");
const PORT = 4323;
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : "";

// The same picks the page renders. Shown full width: 1.5x; shown half width or less: 1x.
const home = JSON.parse(fs.readFileSync(path.join(WEB, "src/lib/home.json"), "utf8"));
const template = (scale) => (t) => ({ name: `template-${t.slug}`, url: `/preview/template/${t.slug}`, w: 1440, h: 900, scale });
const jobs = [
  ...home.stage.map(template(1.5)),
  ...home.picks.map(template(1)),
  ...home.themes.map((t) => ({
    name: `theme-${t.slug}`,
    url: `/preview/template/ledger-accountants?theme=${t.slug}`,
    w: 1440,
    h: 810,
    scale: 1.5,
  })),
  ...home.sections.map((s) => ({ name: `section-${s.slug}`, url: `/preview/${s.slug}`, w: 1200, h: 680, scale: 1 })),
].filter((j) => j.name.includes(only));

fs.mkdirSync(OUT, { recursive: true });
const server = await serveStatic(path.join(WEB, "out"), PORT);
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.scale });
  const res = await page.goto(`http://localhost:${PORT}${j.url}`, { waitUntil: "networkidle" });
  if (!res?.ok()) {
    console.error(`${j.name}: ${res?.status()}`);
    await page.close();
    continue;
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2800);
  const file = path.join(OUT, `${j.name}.webp`);
  await sharp(await page.screenshot())
    .webp({ quality: 82 })
    .toFile(file);
  console.log(`${j.name} ${Math.round(fs.statSync(file).size / 1024)} KB`);
  await page.close();
}
await browser.close();
server.close();
