const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = process.cwd();
const out = {};
out.node = process.version;
out.platform = process.platform + ' ' + process.arch;

try {
  const r = spawnSync('sox', ['--version'], { encoding: 'utf8', shell: true });
  out.sox = { status: r.status, stdout: (r.stdout || '').trim().slice(0, 200), stderr: (r.stderr || '').trim().slice(0, 200), error: r.error ? String(r.error) : null };
} catch (e) { out.sox = 'ERR ' + e.message; }

const steam = process.argv[2] || 'F:\\SteamLibrary';
const dd = path.join(steam, 'steamapps', 'common', 'DarkestDungeon');
out.ddPath = dd;
out.ddExists = fs.existsSync(dd);

if (out.ddExists) {
  try {
    out.ddTop = fs.readdirSync(dd, { withFileTypes: true }).map(e => (e.isDirectory() ? 'D:' : 'F:') + e.name).slice(0, 200);
  } catch (e) { out.ddTop = 'ERR ' + e.message; }

  const exts = {};
  const artFiles = [];
  (function walk(d, depth) {
    if (depth < 0) return;
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p, depth - 1);
      else {
        const ext = path.extname(e.name).toLowerCase();
        exts[ext] = (exts[ext] || 0) + 1;
        if (ext === '.art' && artFiles.length < 60) artFiles.push(path.relative(dd, p));
      }
    }
  })(dd, 3);
  out.ddExtCounts = exts;
  out.ddArtFiles = artFiles;
}

try {
  const s = fs.readFileSync(path.join(root, 'dev/importHelpers.ts'), 'utf8');
  out.importHelpersLen = s.length;
  out.importHelpersTail = s.slice(3800);
} catch (e) { out.importHelpersTail = 'MISSING ' + e.message; }

console.log(JSON.stringify(out, null, 2));