const fs = require('fs');
const path = require('path');

const root = process.cwd();
const out = {};

function stats(dir) {
  const res = { exists: false, files: 0, bytes: 0, exts: {}, sample: [] };
  if (!fs.existsSync(dir)) return res;
  res.exists = true;
  (function walk(d, rel) {
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(p, r);
      else {
        const st = fs.statSync(p);
        res.files++; res.bytes += st.size;
        const ext = path.extname(e.name).toLowerCase();
        res.exts[ext] = (res.exts[ext] || 0) + 1;
        if (res.sample.length < 20) res.sample.push({ path: r, size: st.size });
      }
    }
  })(dir, '');
  return res;
}

out.localImages = stats(path.join(root, 'src/assets/dd/images'));
out.localDdSubdirs = fs.existsSync(path.join(root, 'src/assets/dd'))
  ? fs.readdirSync(path.join(root, 'src/assets/dd'), { withFileTypes: true }).map(e => (e.isDirectory() ? 'D:' : 'F:') + e.name)
  : 'MISSING';

const dd = 'F:\\SteamLibrary\\steamapps\\common\\DarkestDungeon';
if (fs.existsSync(dd)) {
  const matches = {};
  const queries = ['currency','candle','icon','heirloom','arrow','sort','progression','map','inventory','pass','background','_bg','estate','town','character','portrait','roster','sword','shield','slot','button','skill','inv_','title','loading','quest','room'];
  (function walk(d) {
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.toLowerCase().endsWith('.png')) {
        const lower = e.name.toLowerCase();
        for (const q of queries) {
          if (lower.includes(q)) { matches[q] = (matches[q] || 0) + 1; }
        }
      }
    }
  })(dd);
  out.ddPngMatchesByQuery = matches;
}

console.log(JSON.stringify(out, null, 2));