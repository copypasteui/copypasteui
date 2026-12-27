// Every file the tools read or write in someone's project goes through here, so nothing outside it is touched.
import fs from "node:fs";
import path from "node:path";

/**
 * Throws unless `file` is inside `projectDir` once symbolic links are followed. A project can contain links that point
 * anywhere (a cloned repository, for example), so comparing the paths as text isn't enough.
 */
export function assertInside(projectDir: string, file: string) {
  const root = path.resolve(projectDir);
  const target = path.resolve(file);
  const within = (dir: string, p: string) => p === dir || p.startsWith(dir.endsWith(path.sep) ? dir : dir + path.sep);
  if (!within(root, target)) throw new Error(`${target} is outside the project folder ${root}`);
  // The file or its folders may not exist yet: follow links from the closest part that does. lstat also sees a link
  // whose target is missing, which writing would create.
  let existing = target;
  while (existing !== root && !fs.lstatSync(existing, { throwIfNoEntry: false })) existing = path.dirname(existing);
  let real: string | null = null;
  try {
    real = fs.realpathSync(existing);
  } catch {
    // A broken or circular link.
  }
  if (!real || !within(fs.realpathSync(root), real)) throw new Error(`${existing} is a link that leads outside the project folder ${root}`);
}

export function writeInside(projectDir: string, file: string, content: string) {
  assertInside(projectDir, file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

export function readInside(projectDir: string, file: string) {
  assertInside(projectDir, file);
  return fs.readFileSync(file, "utf8");
}
