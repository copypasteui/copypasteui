// The tools write into people's projects, so these check they can't be led outside one or turn a detail into code.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach, test } from "node:test";
import { fillBusinessDetails } from "../dist/business.js";
import { installComponent } from "../dist/install.js";
import { loadPlan, savePlan } from "../dist/plan.js";
import { Registry } from "../dist/registry.js";

const component = { exportName: "Hero", code: "new code", installPath: "components/copypasteui/Hero.tsx", installCommand: null };
const theme = { slug: "forest", name: "Forest", css: "", tailwindV4: "", shadcnUrl: "" };
const index = {
  components: [{ exportName: "Hero", collection: "olea" }],
  templates: [{ slug: "olea", name: "Olea — Restaurant" }],
};
let project, outside;
beforeEach(() => {
  project = fs.mkdtempSync(path.join(os.tmpdir(), "cpui-project-"));
  outside = fs.mkdtempSync(path.join(os.tmpdir(), "cpui-outside-"));
  fs.mkdirSync(path.join(project, "components/copypasteui"), { recursive: true });
});
const hero = () => path.join(project, "components/copypasteui/Hero.tsx");
const fill = (source, details, opts) => {
  fs.writeFileSync(hero(), source);
  fillBusinessDetails(index, project, details, { apply: true, ...opts });
  return fs.readFileSync(hero(), "utf8");
};

test("a theme's name can't lead outside the project", () => {
  const slug = `x/../../../../${path.basename(outside)}/evil`;
  assert.throws(() => installComponent(component, project, { theme: { ...theme, slug } }), /outside the project/);
  assert.deepEqual(fs.readdirSync(outside), []);
});

test("doesn't write through a folder that links outside, but follows one inside", () => {
  fs.symlinkSync(outside, path.join(project, "linked"));
  assert.throws(() => installComponent(component, project, { dir: "linked" }), /leads outside the project/);
  assert.throws(() => installComponent(component, project, { dir: "linked/new/folder" }), /leads outside the project/);
  assert.throws(() => fillBusinessDetails(index, project, { name: "X" }, { dir: "linked" }), /leads outside the project/);
  assert.deepEqual(fs.readdirSync(outside), []);
  fs.symlinkSync(path.join(project, "components"), path.join(project, "ui"));
  assert.equal(installComponent(component, project, { dir: "ui" }).written.length, 1);
});

test("doesn't replace or create a file through a link, even with overwrite", () => {
  for (const target of ["existing", "missing"]) {
    const file = path.join(outside, target);
    if (target === "existing") fs.writeFileSync(file, "mine");
    fs.rmSync(hero(), { force: true });
    fs.symlinkSync(file, hero());
    assert.throws(() => installComponent(component, project, { overwrite: true }), /leads outside the project/);
  }
  assert.equal(fs.readFileSync(path.join(outside, "existing"), "utf8"), "mine");
  assert.deepEqual(fs.readdirSync(outside), ["existing"]);
});

test("filling in details skips files that are links", () => {
  const config = path.join(outside, ".gitconfig");
  fs.writeFileSync(config, "email = me@real.example\n");
  fs.symlinkSync(config, hero());
  assert.deepEqual(fillBusinessDetails(index, project, { email: "new@shop.example" }, { apply: true }).files, []);
  assert.equal(fs.readFileSync(config, "utf8"), "email = me@real.example\n");
});

test("the plan and the saved details aren't read or written through a link", () => {
  const rc = path.join(outside, ".zshrc");
  fs.writeFileSync(rc, "export A=1\n");
  for (const f of ["copypasteui.config.json", "copypasteui.business.json"]) fs.symlinkSync(rc, path.join(project, f));
  assert.throws(() => savePlan(project, {}), /leads outside the project/);
  assert.throws(() => loadPlan(project), /leads outside the project/);
  assert.throws(() => fill("Olea", { name: "Crumb" }), /leads outside the project/);
  assert.equal(fs.readFileSync(rc, "utf8"), "export A=1\n");
});

test("works in a project folder that is itself reached through a link", () => {
  const link = path.join(outside, "project");
  fs.symlinkSync(project, link);
  assert.equal(installComponent(component, link).written.length, 1);
  savePlan(link, { version: 1 });
  assert.deepEqual(loadPlan(link), { version: 1 });
});

test("quotes in a name become curly ones, so they can't end a string", () => {
  const source = `const a = "Olea"; const b = 'Olea'; const c = <p title="Olea">Olea</p>;`;
  assert.equal(fill(source, { name: 'The "Good" Cafe' }), source.replaceAll("Olea", "The “Good” Cafe"));
  assert.equal(fill(source, { name: "Joe's 'Best' Cafe" }), source.replaceAll("Olea", "Joe’s ‘Best’ Cafe"));
  assert.equal(fill(source, { name: '"+alert(1)+"' }), source.replaceAll("Olea", "“+alert(1)+”"));
  assert.equal(fill(source, { name: "Hale & Partners" }), source.replaceAll("Olea", "Hale & Partners"));
});

test("refuses details that would become code, and changes nothing", () => {
  for (const name of ["{process.env.KEY}", "<b>Crumb</b>", "Crumb\\", "`Crumb`", "*/ alert(1) /*"])
    assert.throws(() => fill("Olea", { name }), /can't contain/, name);
  assert.equal(fs.readFileSync(hero(), "utf8"), "Olea");
  assert.throws(() => fill("14 Harbour Row", {}, { replace: { "14 Harbour Row": "{evil}" } }), /can't contain/);
});

test("a replacement that names code is still a code edit", () => {
  assert.equal(fill('<a href="#">Book</a>', {}, { replace: { 'href="#"': 'href="/book"' } }), '<a href="/book">Book</a>');
});

test("registries never share a cache, and an item under another name is ignored", async (t) => {
  const cache = path.join(outside, "cache");
  const served = {};
  t.mock.method(globalThis, "fetch", async (url) =>
    url in served ? new Response(JSON.stringify(served[url])) : new Response("", { status: 404 }),
  );
  for (const team of ["a", "b"])
    served[`https://registry.example.com/team-${team}/index.json`] = { team, components: [], themes: [{ slug: "forest" }], templates: [] };
  served["https://registry.example.com/team-a/themes/forest.json"] = { slug: "x/../../evil" };
  const a = new Registry("https://registry.example.com/team-a", cache);
  const b = new Registry("https://registry.example.com/team-b", cache);
  assert.equal((await a.getIndex()).team, "a");
  assert.equal((await b.getIndex()).team, "b");
  assert.equal((await a.getTheme("forest")).slug, "forest", "falls back to the bundled theme");
});
