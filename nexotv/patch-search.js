// Adds programme title search: a channel matches when its name or one of its
// current or upcoming guide programmes contains the search text.
const fs = require('fs');
const path = require('path');
function find(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = find(p); if (r) return r; }
    else if (e.name === 'builder.js' && p.includes(path.join('addon', 'builder.js'))) return p;
  }
  return null;
}
const file = find('/app/packages/backend/dist');
if (!file) { console.error('builder.js not found'); process.exit(1); }
const src = fs.readFileSync(file, 'utf8');
const re = /items = items\.filter\(\(i\) => i\.name\.toLowerCase\(\)\.includes\(q\)\);/;
if (!re.test(src)) { console.error('search filter not found in ' + file); process.exit(1); }
const out = src.replace(re, [
  'await addonInstance.ensureEpgLoaded();',
  'const byName = items.filter((i) => i.name.toLowerCase().includes(q));',
  'const byShow = items.filter((i) => !i.name.toLowerCase().includes(q) && (addonInstance.programmesOf(i) || []).some((p) => p && p.title && String(p.title).toLowerCase().includes(q)));',
  'items = byName.concat(byShow);'
].join('\n                    '));
fs.writeFileSync(file, out);
console.log('Patched programme search into ' + file);
