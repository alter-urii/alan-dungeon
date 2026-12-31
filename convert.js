const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = process.cwd();
const imgDir = path.join(root, 'src/assets/dd/images');
const outDir = path.join(root, 'build/dds');
const texconv = path.join(root, 'texconv.exe');

if (!fs.existsSync(texconv)) {
  console.error('Falta texconv.exe en ' + root);
  console.error('Descargalo de https://github.com/microsoft/DirectXTex/releases y ponelo en la raiz del repo.');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

function walk(dir, fn) {
  if (!fs.existsSync(dir)) return;
  (function rec(d) {
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) rec(p); else fn(p, e.name);
    }
  })(dir);
}

const files = [];
walk(imgDir, (p, name) => {
  if (name.toLowerCase().endsWith('.png')) files.push(p);
});

console.log(`Convirtiendo ${files.length} PNGs a DDS (BC3/DXT5)...`);

let ok = 0, fail = 0;
const manifest = [];
const t0 = Date.now();

for (const file of files) {
  const rel = path.relative(imgDir, file).replace(/\\/g, '/');
  const flat = rel.replace(/\//g, '__').replace(/\.png$/i, '.dds');
  const outPath = path.join(outDir, flat);

  const r = spawnSync(texconv, ['-f', 'BC3_UNORM', '-y', '-o', outDir, file], { encoding: 'utf8' });
  if (r.status !== 0) {
    fail++;
    console.error('FAIL:', rel, '|', (r.stderr || r.stdout || '').trim().slice(0, 200));
    continue;
  }

  const produced = path.join(outDir, path.basename(file).replace(/\.png$/i, '.dds'));
  if (!fs.existsSync(produced)) {
    fail++;
    console.error('SIN OUTPUT:', rel);
    continue;
  }
  if (produced !== outPath) {
    try { fs.renameSync(produced, outPath); } catch (e) { fail++; console.error('RENAME FAIL:', rel, e.message); continue; }
  }
  manifest.push({ src: rel, dds: flat });
  ok++;
  if ((ok + fail) % 200 === 0) {
    const dt = ((Date.now() - t0) / 1000).toFixed(0);
    console.log(`  ${ok + fail}/${files.length} (ok ${ok}, fail ${fail}, ${dt}s)`);
  }
}

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Listo: ${ok} ok, ${fail} fail. Manifest: build/dds/manifest.json`);