// Adds a TV guide page (/<token>/guide) and its data (/<token>/guide.json) to NexoTV.
const fs = require('fs');
const path = require('path');
function find(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = find(p); if (r) return r; }
    else if (e.name === 'stremio.js' && p.includes(path.join('routes', 'stremio.js'))) return p;
  }
  return null;
}
const file = find(process.argv[2] || '/app/packages/backend/dist');
if (!file) { console.error('routes/stremio.js not found'); process.exit(1); }
const src = fs.readFileSync(file, 'utf8');
const anchor = "router.get('/:token/check.json'";
if (!src.includes(anchor)) { console.error('check.json route not found in ' + file); process.exit(1); }
const routes = `
const __guideHtml = require('fs').readFileSync('/app/guide/guide.html', 'utf8');
router.get('/:token/guide', (req, res) => {
    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('Cache-Control', 'no-store');
    res.send(__guideHtml);
});
router.get('/:token/guide.json', async (req, res) => {
    const addon = req.addonInterface && req.addonInterface.addonInstance;
    if (!addon) return res.status(500).json({ error: 'Interface not ready' });
    try {
        await addon.ensureEpgLoaded();
        const chans = await addon.getChannelsForCatalog();
        const now = Date.now();
        const out = [];
        const seen = new Set();
        for (const it of chans) {
            const progs = (addon.programmesOf(it) || [])
                .filter((p) => p && p.stop > now)
                .slice(0, 6)
                .map((p) => [p.start, p.stop, p.title || '', String(p.desc || '').slice(0, 300)]);
            if (!progs.length) continue;
            const m = addon.generateMetaPreview(it);
            const key = m.name + '|' + progs[0][0] + '|' + progs[0][2];
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({ id: m.id, n: m.name, l: m.logo || m.poster || '', g: (m.genres || [])[0] || '', p: progs });
        }
        res.set('Cache-Control', 'no-store');
        res.json({ generated: now, channels: out });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});
`;
fs.writeFileSync(file, src.replace(anchor, routes + anchor));
console.log('Patched TV guide routes into ' + file);
