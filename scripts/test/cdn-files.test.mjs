// The upload script publishes files from a maintainer's machine, so a link in the registry must never choose which.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { CDN, cdnFile } from "../cdn-files.mjs";

test("a link maps to the file at the same path under apps/web/public", () => {
  assert.deepEqual(cdnFile("/repo", `${CDN}thumbs/templates/olea-restaurant.webm#t=1.5`), {
    url: `${CDN}thumbs/templates/olea-restaurant.webm`,
    key: "thumbs/templates/olea-restaurant.webm",
    file: path.join("/repo", "apps/web/public/thumbs/templates/olea-restaurant.webm"),
  });
  assert.equal(cdnFile("/repo", `${CDN}og/site.png`).file, path.join("/repo", "brand/social/og-default-1200x630.png"));
});

for (const link of [
  "../../../.ssh/id_rsa#x.jpg",
  "thumbs/../../secret.jpg",
  "/etc/x.jpg",
  "%2e%2e/x.jpg",
  ".env",
  ".env.jpg",
  "a.txt",
  "a\\..\\b.jpg",
  "",
])
  test(`refuses ${link || "an empty path"}`, () => assert.throws(() => cdnFile("/repo", CDN + link), /not a plain image or video link/));

test("refuses a picture that is a link to a file somewhere else", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cpui-cdn-"));
  fs.mkdirSync(path.join(dir, "apps/web/public"), { recursive: true });
  fs.writeFileSync(path.join(dir, "private.txt"), "secret");
  fs.symlinkSync(path.join(dir, "private.txt"), path.join(dir, "apps/web/public/a.jpg"));
  assert.throws(() => cdnFile(dir, `${CDN}a.jpg`), /somewhere else/);
  fs.rmSync(dir, { recursive: true });
});
