// Adds an "On Now" catalog: every channel's current show as a card, so Nuvio has a guide row.
const fs = require('fs');
const path = require('path');
const root = process.argv[2] || '/app/packages/backend/dist';
function find(dir, name, part) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = find(p, name, part); if (r) return r; }
    else if (e.name === name && p.includes(part)) return p;
  }
  return null;
}
function must(cond, msg) { if (!cond) { console.error(msg); process.exit(1); } }

// 1. Manifest: declare the catalog after the main one
const mf = find(root, 'manifest.js', path.join('addon', 'manifest.js'));
must(mf, 'addon/manifest.js not found');
let m = fs.readFileSync(mf, 'utf8');
const mAnchor = /genres: \[\]\s*\n(\s*)\}/;
must(mAnchor.test(m), 'catalog anchor not found in ' + mf);
m = m.replace(mAnchor, (all, ind) => all + `,
${ind}{
${ind}    type: 'tv',
${ind}    id: 'iptv_onnow',
${ind}    name: 'On Now',
${ind}    extra: [
${ind}        { name: 'genre', isRequired: false, options: ['AU', 'NZ', 'UK', 'US', 'Sport', 'News'] },
${ind}        { name: 'search', isRequired: false },
${ind}        { name: 'skip' }
${ind}    ],
${ind}    genres: ['AU', 'NZ', 'UK', 'US', 'Sport', 'News']
${ind}}`);
fs.writeFileSync(mf, m);

// 2. Catalog handler: answer the new catalog from the guide data
const bf = find(root, 'builder.js', path.join('addon', 'builder.js'));
must(bf, 'addon/builder.js not found');
let b = fs.readFileSync(bf, 'utf8');
const bAnchor = 'const channels = await addonInstance.getChannelsForCatalog();';
must(b.includes(bAnchor), 'catalog handler anchor not found in ' + bf);
b = b.replace(bAnchor, bAnchor + `
                if (args.type === 'tv' && args.id === 'iptv_onnow') return await __dbOnNow(addonInstance, channels, args.extra || {});`);
b += `
async function __dbOnNow(addon, channels, extra) {
    await addon.ensureEpgLoaded();
    const now = Date.now();
    const tf = new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: process.env.GUIDE_TZ || 'Australia/Hobart' });
    const t = (ms) => tf.format(new Date(ms)).replace(/\\s/g, '').toLowerCase();
    const plain = (s) => String(s || '').normalize('NFKD').replace(/[^\\x20-\\x7E]/g, '').replace(/\\s+/g, ' ').trim();
    const genre = extra.genre && extra.genre !== 'All' ? extra.genre : '';
    const q = (extra.search || '').toLowerCase();
    const rows = [];
    const seen = new Set();
    for (const it of channels) {
        const progs = (addon.programmesOf(it) || []).filter((p) => p && p.stop > now).sort((a, c) => a.start - c.start);
        const cur = progs.find((p) => p.start <= now);
        if (!cur || !cur.title) continue;
        const m = addon.generateMetaPreview(it);
        const group = plain((m.genres || [])[0] || '');
        const chan = plain(m.name);
        if (genre === 'Sport' && !/SPORT|ESPN|CRICKET|RACING|TENNIS|FOOTBALL|NRL|AFL|NFL|NBA|NHL|MLB|UFC|GOLF/i.test(group + ' ' + chan)) continue;
        if (genre === 'News' && !/NEWS|CNN|BBC NEWS|SKY NEWS|BLOOMBERG|CNBC|MSNBC|FOX NEWS/i.test(group + ' ' + chan)) continue;
        if (['AU', 'NZ', 'UK', 'US'].includes(genre) && !group.startsWith(genre + '|')) continue;
        if (q && !String(cur.title).toLowerCase().includes(q) && !chan.toLowerCase().includes(q)) continue;
        const key = String(cur.title) + '|' + cur.start + '|' + chan.replace(/\\b(FHD|HD|SD|UHD|4K|HEVC|RAW)\\b/gi, '').replace(/\\s+/g, ' ').trim();
        if (seen.has(key)) continue;
        seen.add(key);
        const next = progs.find((p) => p.start >= cur.stop);
        const short = chan.replace(/^[A-Z]+:\\s*/, '');
        rows.push({
            ...m,
            name: String(cur.title),
            releaseInfo: short + ' until ' + t(cur.stop),
            description: short + '\\n\\n📡 NOW: ' + cur.title + ' (' + t(cur.start) + ' to ' + t(cur.stop) + ')' +
                (next ? '\\nNEXT: ' + next.title + ' at ' + t(next.start) : '') +
                (cur.desc ? '\\n\\n' + String(cur.desc).slice(0, 400) : '')
        });
    }
    const skip = parseInt(extra.skip || '0', 10) || 0;
    return { metas: rows.slice(skip, skip + 100), cacheMaxAge: 60, staleRevalidate: 60 };
}
`;
fs.writeFileSync(bf, b);
console.log('Patched On Now catalog into ' + mf + ' and ' + bf);
