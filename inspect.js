const fs = require('fs');
const path = require('path');
const root = process.cwd();
const out = { cwd: root };

try {
  out.packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
} catch (e) { out.packageJson = 'NOT FOUND: ' + e.message; }

function walk(dir, depth, prefix) {
  if (depth < 0) return [];
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
  const lines = [];
  for (const e of entries) {
    if (['node_modules','.git','dist','build'].includes(e.name)) continue;
    const isDir = e.isDirectory();
    lines.push(prefix + e.name + (isDir ? '/' : ''));
    if (isDir && depth > 0) lines.push(...walk(path.join(dir, e.name), depth - 1, prefix + '  '));
  }
  return lines;
}
out.tree = walk(root, 2, '').slice(0, 200);

for (const f of ['dev/importAssets.ts','tsconfig.json','src']) {
  const p = path.join(root, f);
  out[f] = fs.existsSync(p)
    ? (fs.statSync(p).isDirectory() ? 'DIR' : fs.statSync(p).size + ' bytes')
    : 'MISSING';
}

try {
  const ia = fs.readFileSync(path.join(root, 'dev/importAssets.ts'), 'utf8');
  out.importAssetsHead = ia.slice(0, 3000);
  out.importAssetsLength = ia.length;
} catch (e) { out.importAssetsHead = 'NOT FOUND'; }

const exts = {};
function scanExts(dir, depth) {
  if (depth < 0) return;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (['node_modules','.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scanExts(p, depth - 1);
    else { const ext = path.extname(e.name).toLowerCase(); exts[ext] = (exts[ext] || 0) + 1; }
  }
}
scanExts(root, 4);
out.extCounts = exts;

console.log(JSON.stringify(out, null, 2));