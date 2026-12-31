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
      if (e.isDirectory()) rec(p); else fn(p, e.name);
    }
  })(dir);
}

function pngSize(file) {
  const fd = fs.openSync(file, 'r');
  const b = Buffer.alloc(24); fs.readSync(fd, b, 0, 24, 0); fs.closeSync(fd);
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function wavInfo(file) {
  const fd = fs.openSync(file, 'r');
  const size = fs.fstatSync(fd).size;
  const b = Buffer.alloc(Math.min(size, 4096)); fs.readSync(fd, b, 0, b.length, 0); fs.closeSync(fd);
  if (b.toString('ascii', 0, 4) !== 'RIFF') return null;
  let off = 12, fmt = null, dataSize = size - 44;
  while (off + 8 <= b.length) {
    const id = b.toString('ascii', off, off + 4);
    const sz = b.readUInt32LE(off + 4);
    if (id === 'fmt ') fmt = { channels: b.readUInt16LE(off + 10), rate: b.readUInt32LE(off + 12), bits: b.readUInt16LE(off + 22) };
    if (id === 'data') { dataSize = sz; break; }
    off += 8 + sz + (sz % 2);
  }
  return fmt ? { ...fmt, dataSize } : null;
}

const STREAM_IMG = /background|loading_screen|title_bg|town_bg|game_over|quest_select|provision|activity_log|town_event|_bg/i;

const imgRes = { dxt1: 0, dxt5: 0, n: 0 };
const imgStream = { dxt1: 0, dxt5: 0, n: 0 };
walk(imgDir, (p, name) => {
  if (!name.toLowerCase().endsWith('.png')) return;
  const s = pngSize(p); if (!s) return;
  const bx = Math.ceil(s.w / 4), by = Math.ceil(s.h / 4);
  const dxt1 = bx * by * 8, dxt5 = bx * by * 16;
  const rel = path.relative(imgDir, p);
  const stream = STREAM_IMG.test(rel) || s.w > 1024 || s.h > 1024;
  const t = stream ? imgStream : imgRes;
  t.dxt1 += dxt1; t.dxt5 += dxt5; t.n++;
});

const audRes = { vag: 0, n: 0 };
const audStream = { vag: 0, n: 0, sec: 0 };
walk(audDir, (p, name) => {
  if (!name.toLowerCase().endsWith('.wav')) return;
  const w = wavInfo(p); if (!w) return;
  const samples = w.dataSize / (w.bits / 8);
  const vag = Math.ceil(samples / 28) * 16 + 0x40;
  const sec = samples / w.rate;
  if (sec >= 10) { audStream.vag += vag; audStream.n++; audStream.sec += sec; }
  else { audRes.vag += vag; audRes.n++; }
});

const mb = n => (n / 1048576).toFixed(1);
console.log('=== IMAGENES ===');
console.log(`RESIDENT:  ${imgRes.n} archivos  DXT1 ${mb(imgRes.dxt1)} MB  DXT5 ${mb(imgRes.dxt5)} MB`);
console.log(`STREAM:    ${imgStream.n} archivos  DXT1 ${mb(imgStream.dxt1)} MB  DXT5 ${mb(imgStream.dxt5)} MB`);
console.log('\n=== AUDIO ===');
console.log(`RESIDENT:  ${audRes.n} archivos  VAG ${mb(audRes.vag)} MB`);
console.log(`STREAM:    ${audStream.n} archivos  VAG ${mb(audStream.vag)} MB  (${audStream.sec.toFixed(0)}s totales)`);