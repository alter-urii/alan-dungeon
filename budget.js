const fs = require('fs');
const path = require('path');
const root = process.cwd();
const imgDir = path.join(root, 'src/assets/dd/images');
const audDir = path.join(root, 'src/assets/dd/audio_raw');

function walk(dir, fn) {
  if (!fs.existsSync(dir)) return;
  (function rec(d) {
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) rec(p);
      else fn(p, e.name);
    }
  })(dir);
}

function pngSize(file) {
  const fd = fs.openSync(file, 'r');
  const b = Buffer.alloc(24);
  fs.readSync(fd, b, 0, 24, 0);
  fs.closeSync(fd);
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function wavInfo(file) {
  const fd = fs.openSync(file, 'r');
  const size = fs.fstatSync(fd).size;
  const b = Buffer.alloc(Math.min(size, 4096));
  fs.readSync(fd, b, 0, b.length, 0);
  fs.closeSync(fd);
  if (b.toString('ascii', 0, 4) !== 'RIFF') return null;
  let off = 12, fmt = null, dataSize = size - 44;
  while (off + 8 <= b.length) {
    const id = b.toString('ascii', off, off + 4);
    const sz = b.readUInt32LE(off + 4);
    if (id === 'fmt ') {
      fmt = {
        channels: b.readUInt16LE(off + 10),
        rate: b.readUInt32LE(off + 12),
        bits: b.readUInt16LE(off + 22),
      };
    }
    if (id === 'data') { dataSize = sz; break; }
    off += 8 + sz + (sz % 2);
  }
  return fmt ? { ...fmt, dataSize } : null;
}

// --- Imágenes ---
const imgs = [];
walk(imgDir, (p, name) => {
  if (!name.toLowerCase().endsWith('.png')) return;
  const s = pngSize(p);
  if (!s) return;
  const bx = Math.ceil(s.w / 4), by = Math.ceil(s.h / 4);
  const dxt1 = bx * by * 8;
  const dxt5 = bx * by * 16;
  imgs.push({ path: path.relative(imgDir, p), w: s.w, h: s.h, dxt1, dxt5 });
});
imgs.sort((a, b) => b.dxt5 - a.dxt5);

const imgSum = imgs.reduce((a, i) => ({ dxt1: a.dxt1 + i.dxt1, dxt5: a.dxt5 + i.dxt5 }), { dxt1: 0, dxt5: 0 });

// --- Audio ---
const auds = [];
let wavTotal = 0, vagTotal = 0;
walk(audDir, (p, name) => {
  if (!name.toLowerCase().endsWith('.wav')) return;
  const w = wavInfo(p);
  if (!w) return;
  const samples = w.dataSize / (w.bits / 8);
  const vag = Math.ceil(samples / 28) * 16 + 0x40;
  wavTotal += w.dataSize;
  vagTotal += vag;
  auds.push({ path: path.relative(audDir, p), samples, vag, sec: samples / w.rate });
});
auds.sort((a, b) => b.vag - a.vag);

const mb = n => (n / 1048576).toFixed(1);

console.log('=== IMAGENES ===');
console.log(`archivos: ${imgs.length}`);
console.log(`DXT1 (sin alpha): ${mb(imgSum.dxt1)} MB`);
console.log(`DXT5 (con alpha): ${mb(imgSum.dxt5)} MB`);
console.log('Top 15 por tamano DXT5:');
imgs.slice(0, 15).forEach(i => console.log(`  ${mb(i.dxt5)} MB  ${i.w}x${i.h}  ${i.path}`));

console.log('\n=== AUDIO ===');
console.log(`archivos: ${auds.length}`);
console.log(`WAV PCM actual: ${mb(wavTotal)} MB`);
console.log(`VAG estimado:   ${mb(vagTotal)} MB`);
console.log('Top 15 por tamano VAG:');
auds.slice(0, 15).forEach(a => console.log(`  ${mb(a.vag)} MB  ${a.sec.toFixed(1)}s  ${a.path}`));

console.log('\n=== BUDGET ===');
console.log(`GDDR3 (VRAM): 256 MB -> DXT5 total ${mb(imgSum.dxt5)} MB (margen: ${mb(256*1048576 - imgSum.dxt5)} MB)`);
console.log(`XDR (RAM):    256 MB -> VAG total ${mb(vagTotal)} MB (margen: ${mb(256*1048576 - vagTotal)} MB)`);