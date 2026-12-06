// data/spots.json の住所を国土地理院の住所検索で緯度経度にして、data/geo.json に保存する。
// 使い方: node tools/geocode.mjs
import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync('data/spots.json', 'utf8'));
let geo = {};
try { geo = JSON.parse(fs.readFileSync('data/geo.json', 'utf8')); } catch { /* 初回は空から */ }

const sleep = ms => new Promise(r => setTimeout(r, ms));
const hav = (a, b) => {
  const R = 6371000, r = Math.PI / 180, dla = (b[0] - a[0]) * r, dlo = (b[1] - a[1]) * r;
  const x = Math.sin(dla / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dlo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
// 「高槻市城北町2-14-26 ○○ビル2F」→ 番地までを取り出す
function queries(s) {
  const a = s.ad.normalize('NFKC').replace(/[（(].*$/, '').trim();
  const m = a.match(/^(\D+?)(\d[\d丁目番地号の\-‐－ー−―]*)/);
  if (!m) return [];
  const pref = s.a === 'namba' ? '大阪府大阪市' : '大阪府';
  const nums = m[2].replace(/丁目|番地?|の|[‐－ー−―]/g, '-').replace(/号/g, '').replace(/-+$/, '').split('-').filter(Boolean);
  const out = [];
  for (let n = Math.min(nums.length, 3); n >= 2; n--) out.push(pref + m[1] + nums.slice(0, n).join('-'));
  return out;
}
async function search(q) {
  const res = await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q=' + encodeURIComponent(q), { headers: { 'user-agent': 'tabacoco-geocode (github.com/70ccc/tabacoco)' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

let done = 0, miss = 0, kept = 0;
for (const s of data.spots) {
  if (!s.ad || s.p === 'x' || !s.ll) continue;
  if (geo[s.ad]) { kept++; continue; }
  let hit = null;
  for (const q of queries(s)) {
    try {
      const list = await search(q);
      for (const f of list) {
        const title = f?.properties?.title || '', c = f?.geometry?.coordinates;
        if (!c || !title.startsWith('大阪府')) continue;
        const ll = [c[1], c[0]];
        if (hav(ll, s.ll) > 1500) continue; // 町の中心から離れすぎた結果は使わない
        hit = [Math.round(ll[0] * 1e6) / 1e6, Math.round(ll[1] * 1e6) / 1e6];
        break;
      }
    } catch (e) { console.error('失敗', q, e.message); }
    await sleep(300);
    if (hit) break;
  }
  if (hit) { geo[s.ad] = hit; done++; } else { miss++; console.log('見つからず:', s.n, '|', s.ad); }
}
fs.writeFileSync('data/geo.json', JSON.stringify(geo, null, 0) + '\n');
console.log(`新しく取得 ${done}件 / 取得済み ${kept}件 / 見つからず ${miss}件`);
