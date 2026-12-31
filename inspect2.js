const fs = require('fs');
const path = require('path');
const root = process.cwd();
const out = {};

for (const f of ['dev/importHelpers.ts','dev/importConfig.ts']) {
  try {
    const s = fs.readFileSync(path.join(root,f),'utf8');
    out[f] = { length: s.length, head: s.slice(0, 4000) };
  } catch(e){ out[f]='MISSING'; }
}

function stats(dir){
  const res = { exists: false, files: 0, bytes: 0, exts: {}, sample: [] };
  if (!fs.existsSync(dir)) return res;
  res.exists = true;
  function walk(d, rel){
    let entries; try{ entries = fs.readdirSync(d,{withFileTypes:true}); }catch{return;}
    for (const e of entries){
      const p = path.join(d, e.name);
      const r = rel ? rel+'/'+e.name : e.name;
      if (e.isDirectory()) walk(p, r);
      else {
        const st = fs.statSync(p);
        res.files++; res.bytes += st.size;
        const ext = path.extname(e.name).toLowerCase();
        res.exts[ext] = (res.exts[ext]||0)+1;
        if (res.sample.length < 30) res.sample.push({ path: r, size: st.size });
      }
    }
  }
  walk(dir, '');
  return res;
}

for (const d of ['src/assets','src/assets/dd','src/assets/images','src/assets/i18n']) {
  out['stats:'+d] = stats(path.join(root,d));
}

const ddPath = path.join(root,'src/assets/dd');
if (fs.existsSync(ddPath)) {
  out.ddSubdirs = fs.readdirSync(ddPath,{withFileTypes:true}).map(e=>e.name+(e.isDirectory()?'/':''));
}

for (const f of ['src/assets/sprites.ts','src/assets/SpriteInfo.ts']) {
  try {
    const s = fs.readFileSync(path.join(root,f),'utf8');
    out[f] = { length: s.length, head: s.slice(0,2000) };
  } catch(e){ out[f]='MISSING'; }
}

console.log(JSON.stringify(out,null,2));