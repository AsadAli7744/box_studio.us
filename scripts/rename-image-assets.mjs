/**
 * Rename public image files and folders to lowercase-hyphen paths,
 * then rewrite every repository reference to the old path.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const imagesRoot = path.join(root, 'public', 'images');
const skipDirs = new Set(['node_modules', '.git', '.next', 'out']);

function slugSegment(name) {
  const ext = path.extname(name);
  const base = ext ? name.slice(0, -ext.length) : name;
  const slug = base
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'image'}${ext.toLowerCase()}`;
}

function toPublic(absPath) {
  return `/${path.relative(path.join(root, 'public'), absPath).split(path.sep).join('/')}`;
}

function collect(dir, dirs = [], files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      dirs.push(full);
      collect(full, dirs, files);
    } else {
      files.push(full);
    }
  }
  return { dirs, files };
}

function finalPublicPath(absPath, isDir) {
  const rel = path.relative(imagesRoot, absPath);
  const parts = rel.split(path.sep).map((part, index, all) => {
    const last = index === all.length - 1;
    if (last && !isDir) return slugSegment(part);
    return slugSegment(part);
  });
  return `/images/${parts.join('/')}`;
}

const { dirs, files } = collect(imagesRoot);
const replacements = [];

for (const dir of dirs) {
  const from = toPublic(dir);
  const to = finalPublicPath(dir, true);
  if (from !== to) replacements.push([from, to]);
}
for (const file of files) {
  const from = toPublic(file);
  const to = finalPublicPath(file, false);
  if (from !== to) replacements.push([from, to]);
}

replacements.sort((a, b) => b[0].length - a[0].length);

// Rename files first, then deepest folders, so paths remain resolvable.
for (const file of files) {
  const targetName = slugSegment(path.basename(file));
  if (targetName === path.basename(file)) continue;
  const target = path.join(path.dirname(file), targetName);
  if (fs.existsSync(target)) throw new Error(`File target exists: ${target}`);
  fs.renameSync(file, target);
}

const dirsDeepest = [...dirs].sort((a, b) => b.length - a.length);
for (const dir of dirsDeepest) {
  if (!fs.existsSync(dir)) continue;
  const targetName = slugSegment(path.basename(dir));
  if (targetName === path.basename(dir)) continue;
  const target = path.join(path.dirname(dir), targetName);
  if (fs.existsSync(target)) throw new Error(`Folder target exists: ${target}`);
  fs.renameSync(dir, target);
}

const textExt = new Set(['.js', '.jsx', '.mjs', '.css', '.json', '.txt', '.md', '.html']);

function walkRepo(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkRepo(full, out);
    else if (textExt.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

let touched = 0;
for (const file of walkRepo(root)) {
  if (file.endsWith(`${path.sep}rename-image-assets.mjs`)) continue;
  let text = fs.readFileSync(file, 'utf8');
  let next = text;
  for (const [from, to] of replacements) {
    next = next.split(from).join(to);
    const encoded = encodeURI(from);
    if (encoded !== from) next = next.split(encoded).join(to);
    const plusEncoded = from.replace(/ /g, '%20');
    if (plusEncoded !== from) next = next.split(plusEncoded).join(to);
  }
  if (next !== text) {
    fs.writeFileSync(file, next);
    touched += 1;
  }
}

console.log(`Planned ${replacements.length} path updates.`);
console.log(`Updated ${touched} text files.`);
for (const [from, to] of replacements) console.log(`${from} -> ${to}`);
