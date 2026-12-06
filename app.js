/* タバココ / TABACOCO */
(() => {
'use strict';
const VERSION = '6';
const ACCENT = '#FF4A1C', INK = '#111111';
const FONT = "Inter,'Noto Sans JP','Noto Sans KR',sans-serif";
const $ = (s, r = document) => r.querySelector(s);

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return e;
}
// 固定の文字列だけに使う（データは通さない）
function icon(markup) { const t = document.createElement('template'); t.innerHTML = markup; return t.content.firstChild; }
const IC = {
  back: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5 L8 12 L15 19"/></svg>',
  down: '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 9 L12 15 L18 9"/></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 12 L10 18 L20 6"/></svg>',
  arrow: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12 L20 12"/><path d="M13 5 L20 12 L13 19"/></svg>',
  locate: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2 V6 M12 18 V22 M2 12 H6 M18 12 H22"/></svg>',
};

const store = {
  get(k, d) { try { const v = localStorage.getItem('tbc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('tbc.' + k, JSON.stringify(v)); } catch (e) { /* 保存できない端末でも動かす */ } },
};

// ------------------------------------------------------------ 文言
const TX = {
  ja: {
    cig: '紙巻', heat: '加熱式', open: '営業中',
    nowTitle: '今すぐ吸える場所', allTitle: '吸える場所', within5: '徒歩5分以内',
    asOf: x => x + '時点', from: x => x + 'から', until: x => x + 'まで', opens: x => x + 'から',
    here: '現在地', h24: '24時間', closed: '営業時間外', hoursUnk: '時間未確認',
    chipCig: '紙巻OK', chipHeat: '加熱式のみ', chipRoom: '喫煙室', chipOut: '屋外で喫煙', chipPub: '喫煙所', chipUnk: '喫煙可',
    subCigRoom: '紙巻は喫煙室', subCigOut: '紙巻は外で', subSeatNo: '席は禁煙', subUnk: '詳細未確認', subSep: '分煙',
    anyone: '誰でも利用可', official: '公式情報',
    tabMap: '地図', tabList: 'リスト', tabSaved: '保存', unit: '件', near: '近い順',
    approx: '約', minUnit: '分', walk: n => '徒歩' + n + '分', walkApprox: n => '徒歩約' + n + '分',
    search: '検索', lang: '言語: 日本語', back: '戻る', close: '閉じる', locate: '現在地へ', zin: '拡大', zout: '縮小', mapLabel: 'の地図',
    seat: '席', cond: '利用条件', hours: '営業時間', info: '情報', memo: '補足', addr: '場所',
    seatAll: '全席喫煙', seatSep: '分煙', seatHeat: '加熱式のみ', seatHeatSep: '分煙（加熱式のみ）', seatNone: '席は禁煙', seatPub: '喫煙所', unk: '未確認',
    cigRoom: '喫煙室で', cigOut: '屋外で', cigNo: '不可',
    cust: 'お店の利用者のみ', any: '誰でも', mall: '地下街の利用者のみ', resv: '完全予約制',
    stunv: '未確認', stok: '現地で確認済み', stoff: '公式情報', stchk: '要確認',
    myRep: 'あなたの報告', askSmoked: 'ここで吸えましたか？', yes: '吸えた', no: '吸えなかった',
    repNote: 'この端末に記録します。「保存」からまとめてコピーできます。',
    route: 'ルート案内', showOnMap: '地図で見る', save: '保存', saved: '保存済み', smokeNow: '今すぐ吸える',
    approxPos: '地図上の位置は、この町の中心です。', stationPos: '地図上の位置は、最寄り駅です。',
    ph: '店名・エリア・駅で検索', nearMe: '現在地の近くで探す', area: 'エリア', soon: '準備中', originT: '起点の駅',
    genre: 'ジャンル', recent: '最近の検索', clearAll: 'すべて削除', noResult: '見つかりませんでした。',
    umeda: '梅田', tennoji: '天王寺', pub: '喫煙所',
    savedT: '保存した場所', savedEmpty: 'まだ保存した場所はありません。', copyRep: '報告をコピー', copied: 'コピーしました',
    repEmpty: 'まだ報告はありません。店のページで「吸えた」「吸えなかった」を押すと、ここに並びます。',
    emptyOpen: 'いま開いている場所は見つかりません。「営業中」をオフにすると、すべて表示します。', empty: '条件に合う場所がありません。',
    hiddenUnk: n => '営業時間が未確認の' + n + '件は、「営業中」をオフにすると表示します。',
    geoFail: '現在地を取得できませんでした。', outOfArea: '現在地は対応エリアの外です。駅を起点にします。',
    days: ['月', '火', '水', '木', '金', '土', '日'], hol: '祝', prehol: '祝前日', daily: '毎日', nextDay: '翌', irregular: '不定休',
    spots: n => n + '件',
  },
  ko: {
    cig: '연초', heat: '전자담배', open: '영업중',
    nowTitle: '지금 피울 수 있는 곳', allTitle: '피울 수 있는 곳', within5: '도보 5분 이내',
    asOf: x => x + ' 기준', from: x => x + '에서', until: x => x + '까지', opens: x => x + '부터',
    here: '현재 위치', h24: '24시간', closed: '영업시간 외', hoursUnk: '시간 미확인',
    chipCig: '연초 OK', chipHeat: '전자담배만', chipRoom: '흡연실', chipOut: '야외 흡연', chipPub: '흡연소', chipUnk: '흡연 가능',
    subCigRoom: '연초는 흡연실', subCigOut: '연초는 밖에서', subSeatNo: '자리는 금연', subUnk: '상세 미확인', subSep: '분연',
    anyone: '누구나 이용', official: '공식 정보',
    tabMap: '지도', tabList: '리스트', tabSaved: '저장', unit: '곳', near: '가까운 순',
    approx: '약 ', minUnit: '분', walk: n => '도보 ' + n + '분', walkApprox: n => '도보 약 ' + n + '분',
    search: '검색', lang: '언어: 한국어', back: '뒤로', close: '닫기', locate: '현재 위치로', zin: '확대', zout: '축소', mapLabel: ' 지도',
    seat: '좌석', cond: '이용 조건', hours: '영업시간', info: '정보', memo: '메모', addr: '위치',
    seatAll: '전석 흡연', seatSep: '분연', seatHeat: '전자담배만', seatHeatSep: '분연(전자담배만)', seatNone: '자리는 금연', seatPub: '흡연소', unk: '미확인',
    cigRoom: '흡연실에서', cigOut: '야외에서', cigNo: '불가',
    cust: '매장 이용객만', any: '누구나', mall: '지하상가 이용객만', resv: '완전 예약제',
    stunv: '미확인', stok: '현장 확인 완료', stoff: '공식 정보', stchk: '확인 필요',
    myRep: '내 제보', askSmoked: '여기서 피웠나요?', yes: '피웠어요', no: '못 피웠어요',
    repNote: '이 기기에 기록됩니다. ‘저장’에서 한꺼번에 복사할 수 있어요.',
    route: '길찾기', showOnMap: '지도에서 보기', save: '저장', saved: '저장됨', smokeNow: '지금 피울 수 있음',
    approxPos: '지도상의 위치는 이 동네의 중심입니다.', stationPos: '지도상의 위치는 가장 가까운 역입니다.',
    ph: '가게 이름, 지역, 역으로 검색', nearMe: '현재 위치 주변에서 찾기', area: '지역', soon: '준비 중', originT: '기준 역',
    genre: '장르', recent: '최근 검색', clearAll: '전체 삭제', noResult: '찾을 수 없습니다.',
    umeda: '우메다', tennoji: '덴노지', pub: '흡연소',
    savedT: '저장한 곳', savedEmpty: '아직 저장한 곳이 없습니다.', copyRep: '제보 복사', copied: '복사했습니다',
    repEmpty: '아직 제보가 없습니다. 가게 페이지에서 ‘피웠어요’ ‘못 피웠어요’를 누르면 여기에 표시됩니다.',
    emptyOpen: '지금 영업 중인 곳을 찾지 못했습니다. ‘영업중’을 끄면 전부 표시됩니다.', empty: '조건에 맞는 곳이 없습니다.',
    hiddenUnk: n => '영업시간 미확인 ' + n + '곳은 ‘영업중’을 끄면 표시됩니다.',
    geoFail: '현재 위치를 가져오지 못했습니다.', outOfArea: '현재 위치가 지원 지역 밖입니다. 역을 기준으로 합니다.',
    days: ['월', '화', '수', '목', '금', '토', '일'], hol: '공휴일', prehol: '공휴일 전날', daily: '매일', nextDay: '다음날 ', irregular: '부정기 휴무',
    spots: n => n + '곳',
  },
};
const GENRES = ['居酒屋', 'バー', 'カフェ', 'カラオケ', '焼肉', '__pub'];

// ------------------------------------------------------------ 状態
const S = {
  lang: store.get('lang', (navigator.language || '').toLowerCase().startsWith('ko') ? 'ko' : 'ja'),
  area: store.get('area', 'takatsuki'),
  station: store.get('station', {}),
  originMode: 'station', me: null, geo: 'unknown',
  cig: false, heat: false, open: true, genre: null, q: '',
  view: 'map', detail: null, searching: false, sel: null,
  fav: new Set(store.get('fav', [])), rep: store.get('rep', {}), recent: store.get('recent', []),
};
let DATA = null, BYID = {}, AREA = null, NOW = null, ORIGIN = null, FILTERED = [], HIDDEN_UNK = 0;
let topY = 0, listY = 0;
let map = null, mapReady = false, meMarker = null, selMarker = null, watchId = null, nav = 0, byGo = false, sheetIds = null;
const t = k => TX[S.lang][k];
const pad = n => String(n).padStart(2, '0');
const genreName = g => g === '__pub' ? t('pub') : (S.lang === 'ko' ? (DATA.genreKo[g] || g) : g);
const stName = st => st[S.lang];

// ------------------------------------------------------------ 時刻と営業時間
function nowJST() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const g = k => p.find(x => x.type === k).value;
  const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(g('weekday'));
  const hh = +g('hour') % 24, mm = +g('minute');
  return { wd, min: hh * 60 + mm, label: hh + ':' + pad(mm) };
}
function hm(m) {
  const x = (m > 0 && m % 1440 === 0) ? 1440 : m % 1440;
  return pad(Math.floor(x / 60)) + ':' + pad(x % 60);
}
function openState(s) {
  if (!s.r) return null;
  const wd = NOW.wd, min = NOW.min, y = (wd + 6) % 7;
  let until = -1, next = null, allday = false;
  for (const [mask, o, c] of s.r) {
    if ((mask >> wd & 1) && min >= o && min < c) { if (c > until) until = c; if (o === 0 && c === 1440) allday = true; }
    if (c > 1440 && (mask >> y & 1) && min < c - 1440 && c - 1440 > until) until = c - 1440;
    if ((mask >> wd & 1) && o > min && (next == null || o < next)) next = o;
  }
  return until >= 0 ? { open: true, until, allday } : { open: false, next };
}
function hoursLabel(os) {
  if (!os) return t('hoursUnk');
  if (os.open) return os.allday ? t('h24') : t('until')(hm(os.until));
  return os.next != null ? t('opens')(hm(os.next)) : t('closed');
}
function koHours(s) {
  if (!s.r) return null;
  const L = TX.ko, groups = new Map();
  for (const [mask, o, c] of s.r) {
    const tm = (o === 0 && c === 1440) ? L.h24 : (hm(o).replace(/^0/, '') + '–' + (c > 1440 ? L.nextDay : '') + hm(c).replace(/^0/, ''));
    if (!groups.has(mask)) groups.set(mask, []);
    groups.get(mask).push(tm);
  }
  const out = [];
  for (const [mask, tms] of groups) {
    let d;
    if ((mask & 127) === 127) d = L.daily;
    else {
      const parts = [];
      let i = 0;
      while (i < 7) {
        if (mask >> i & 1) {
          let j = i;
          while (j + 1 < 7 && (mask >> (j + 1) & 1)) j++;
          parts.push(j - i >= 2 ? L.days[i] + '~' + L.days[j] : (j > i ? L.days[i] + '·' + L.days[j] : L.days[i]));
          i = j + 1;
        } else i++;
      }
      if (mask >> 7 & 1) parts.push(L.hol);
      if (mask >> 8 & 1) parts.push(L.prehol);
      d = parts.join('·');
    }
    out.push(d + ' ' + tms.join(', '));
  }
  let txt = out.join(' / ');
  if ((s.h || '').includes('不定休')) txt += ' (' + L.irregular + ')';
  return txt;
}

// ------------------------------------------------------------ 距離
function hav(a, b) {
  const R = 6371000, r = Math.PI / 180, dla = (b[0] - a[0]) * r, dlo = (b[1] - a[1]) * r;
  const x = Math.sin(dla / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dlo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
function currentStation() { return AREA.stations.find(x => x.id === S.station[AREA.id]) || AREA.stations[0]; }
function origin() {
  if (S.originMode === 'gps' && S.me) return { ll: S.me, sid: null, label: t('here') };
  const st = currentStation();
  return { ll: st.ll, sid: st.id, label: stName(st) };
}
function dist(s) {
  const O = ORIGIN;
  if (s.a !== S.area) return { m: Infinity, kind: 'none' };
  if (O.sid && s.acc) {
    const a = s.acc.find(x => x[0] === O.sid);
    if (a) return { m: a[1] * 80, min: a[1], kind: 'walk' };
  }
  if (!s.ll) return { m: Infinity, kind: 'none' };
  let d = hav(O.ll, s.ll);
  if (s.p === 'x' || s.p === 'b') return { m: d, min: Math.max(1, Math.round(d * 1.3 / 80)), kind: 'm' };
  if (s.p === 's' && s.acc) d += s.acc[0][1] * 80;
  return { m: d, min: Math.max(1, Math.round(d * 1.3 / 80)), kind: 'approx' };
}
const fmtM = m => m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + 'm' : (m / 1000).toFixed(1) + 'km';

// ------------------------------------------------------------ 分類
function cigOf(s) {
  if (s.k === 'p' || s.seat === 'c') return 'ok';
  if (s.seat === 'h') return s.room === 'r' ? 'room' : s.room === 'o' ? 'out' : 'no';
  if (s.seat === 'n') return s.room === 'o' ? 'out' : 'room';
  return 'unk';
}
function chipOf(s) {
  if (s.k === 'p') return ['k', t('chipPub')];
  if (s.seat === 'c') return ['k', t('chipCig')];
  if (s.seat === 'h') return ['o', t('chipHeat')];
  if (s.seat === 'n') return ['d', s.room === 'o' ? t('chipOut') : t('chipRoom')];
  return ['g', t('chipUnk')];
}
function subOf(s) {
  const a = [];
  if (s.k === 'p') {
    if (s.cond) a.push(s.cond === 'any' ? t('anyone') : t(s.cond));
    if (s.st !== 'unv') a.push(t('st' + s.st));
    return a.join(' · ');
  }
  if (s.g) a.push(genreName(s.g));
  if (s.seat === 'h' && s.room === 'r') a.push(t('subCigRoom'));
  else if (s.seat === 'h' && s.room === 'o') a.push(t('subCigOut'));
  else if (s.seat === 'n') a.push(t('subSeatNo'));
  else if (s.seat === 'u') a.push(t('subUnk'));
  else if (s.sep) a.push(t('subSep'));
  return a.join(' · ');
}
function textMatch(s, q) {
  const hay = (s.n + ' ' + (s.ad || '') + ' ' + (s.g || '') + ' ' + (s.tw || '') + ' ' + (s.accRaw || '')).toLowerCase();
  return hay.includes(q);
}
function compute() {
  NOW = nowJST();
  AREA = DATA.areas.find(a => a.id === S.area) || DATA.areas[0];
  S.area = AREA.id;
  ORIGIN = origin();
  const q = S.q.trim().toLowerCase();
  FILTERED = [];
  HIDDEN_UNK = 0;
  for (const s of DATA.spots) {
    if (s.a !== S.area) continue;
    if (S.cig && cigOf(s) === 'no') continue;
    if (S.genre) { if (S.genre === '__pub' ? s.k !== 'p' : !(s.g || '').includes(S.genre)) continue; }
    if (q && !textMatch(s, q)) continue;
    s._os = openState(s);
    if (S.open) { if (!s._os) { HIDDEN_UNK++; continue; } if (!s._os.open) continue; }
    s._d = dist(s);
    FILTERED.push(s);
  }
  FILTERED.sort((a, b) => (a._d.m - b._d.m) || ((b.k === 'p') - (a.k === 'p')) || a.n.localeCompare(b.n, 'ja'));
}

// ------------------------------------------------------------ 行
function rowEl(s, no) {
  const d = s._d || dist(s), os = s._os !== undefined ? s._os : openState(s), chip = chipOf(s);
  let de;
  if (d.kind === 'm') de = h('span', { class: 'dist', text: fmtM(d.m) });
  else if (d.kind === 'walk') de = h('span', { class: 'dist' }, String(d.min), h('small', { text: t('minUnit') }));
  else if (d.kind === 'approx') de = h('span', { class: 'dist' }, h('small', { text: t('approx') }), String(d.min), h('small', { text: t('minUnit') }));
  else de = h('span', { class: 'dist', text: '—' });
  return h('li', null, h('button', { class: 'row' + (S.sel === s.i ? ' sel' : ''), type: 'button', onclick: () => openSpot(s) },
    h('span', { class: 'no', text: no }),
    h('div', { class: 'mid' },
      h('span', { class: 'nm', text: s.n }),
      h('div', { class: 'meta' }, h('span', { class: 'chip ' + chip[0], text: chip[1] }), h('span', { class: 'sub', text: subOf(s) }))),
    h('div', { class: 'rt' }, de, h('span', { class: 'hrs', text: hoursLabel(os) }))));
}
// 店を選ぶ：地図の中心に持ってきて、選択中の印を置く
function setSel(s, opt) {
  opt = opt || {};
  S.sel = s ? s.i : null;
  if (selMarker) { selMarker.remove(); selMarker = null; }
  // 選んだ店の小さいピンは、大きい印の下に隠す
  if (mapReady) map.setFilter('pins', pinFilter());
  if (!s || !s.ll || !map || s.a !== S.area) return;
  selMarker = new maplibregl.Marker({ element: h('div', { class: 'selpin', text: selLabel(s) }) }).setLngLat([s.ll[1], s.ll[0]]).addTo(map);
  const cam = { center: [s.ll[1], s.ll[0]], zoom: opt.keepZoom ? map.getZoom() : Math.max(map.getZoom(), 16.5) };
  if (opt.animate) map.easeTo(cam); else map.jumpTo(cam);
}
function pinFilter() { return ['all', ['!', ['has', 'point_count']], ['!=', ['get', 'id'], S.sel || '']]; }
function selLabel(s) { const i = FILTERED.indexOf(s); return i >= 0 && i < 99 ? pad(i + 1) : ''; }
function openSpot(s) {
  sheetIds = null;
  setSel(s, { keepZoom: false });
  go('s-' + s.i, !!S.detail);
}
function fillRows(ol, list, emptyText) {
  const frag = document.createDocumentFragment();
  list.forEach((s, i) => frag.append(rowEl(s, pad(i + 1))));
  if (!list.length && emptyText) frag.append(h('li', { class: 'empty', text: emptyText }));
  ol.replaceChildren(frag);
}

// ------------------------------------------------------------ 画面
function render() {
  if (!DATA) return;
  compute();
  document.documentElement.lang = S.lang;
  // ヘッダー
  $('#btn-area').replaceChildren(
    AREA['pref_' + S.lang] + ' · ' + AREA[S.lang] + ' · ' + t('from')(ORIGIN.label), icon(IC.down));
  $('#btn-search').setAttribute('aria-label', t('search'));
  const bl = $('#btn-lang');
  bl.textContent = S.lang.toUpperCase();
  bl.setAttribute('aria-label', t('lang'));
  // 絞り込み
  const fc = $('#f-cig'), fh = $('#f-heat'), fo = $('#f-open');
  fc.textContent = t('cig'); fc.setAttribute('aria-pressed', S.cig);
  fh.textContent = t('heat'); fh.setAttribute('aria-pressed', S.heat);
  $('#f-open-t').textContent = t('open'); fo.setAttribute('aria-pressed', S.open);
  const chips = $('#chips');
  const cs = [];
  if (S.genre) cs.push(h('button', { class: 'chipx', type: 'button', onclick: () => { S.genre = null; render(); } }, genreName(S.genre), ' ×'));
  if (S.q) cs.push(h('button', { class: 'chipx', type: 'button', onclick: () => { S.q = ''; render(); } }, '“' + S.q + '” ×'));
  chips.replaceChildren(...cs);
  chips.hidden = !cs.length;
  // タブ
  const tabs = { map: 'tabMap', list: 'tabList', saved: 'tabSaved' };
  for (const b of $('#tabs').children) {
    b.textContent = t(tabs[b.dataset.tab]);
    if (b.dataset.tab === S.view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }
  for (const v of ['map', 'list', 'saved']) $('#v-' + v).hidden = S.view !== v;
  // 地図タブ
  const near = FILTERED.filter(s => s._d.m <= 400);
  $('#top-n').textContent = near.length;
  $('#top-title').textContent = S.open ? t('nowTitle') : t('allTitle');
  $('#top-sub').textContent = t('from')(ORIGIN.label) + (S.lang === 'ko' ? ' ' : '') + t('within5') + ' · ' + t('asOf')(NOW.label);
  $('#mapwrap').setAttribute('aria-label', AREA[S.lang] + t('mapLabel'));
  $('#btn-locate').setAttribute('aria-label', t('locate'));
  $('#lp').hidden = !!S.detail;
  if (S.view === 'map' && !S.detail) { const tl = $('#toplist'); fillRows(tl, FILTERED.slice(0, 30), S.open ? t('emptyOpen') : t('empty')); tl.scrollTop = topY; }
  // リストタブ
  if (S.view === 'list') {
    $('#list-n').textContent = FILTERED.length;
    $('#list-unit').textContent = t('unit');
    $('#list-sort').textContent = t('near');
    fillRows($('#list'), FILTERED, S.open ? t('emptyOpen') : t('empty'));
    $('#v-list').scrollTop = listY;
    const note = $('#list-note');
    note.hidden = !(S.open && HIDDEN_UNK > 0);
    note.textContent = t('hiddenUnk')(HIDDEN_UNK);
  }
  if (S.view === 'saved') renderSaved();
  if (sheetIds) renderSheet();
  if (selMarker && S.sel && BYID[S.sel]) selMarker.getElement().textContent = selLabel(BYID[S.sel]);
  refreshMap();
  if (S.detail) renderDetail(); else $('#detail').hidden = true;
  if (S.searching) { if ($('#search').hidden) renderSearch(); } else $('#search').hidden = true;
}

function renderSaved() {
  const el = $('#v-saved');
  const favs = DATA.spots.filter(s => S.fav.has(s.i));
  favs.forEach(s => { s._d = undefined; s._os = undefined; });
  const ol = h('ol', { class: 'rows' });
  fillRows(ol, favs, t('savedEmpty'));
  const reps = Object.entries(S.rep).filter(([id]) => BYID[id]).sort((a, b) => (b[1].t || '').localeCompare(a[1].t || ''));
  const box = h('textarea', { class: 'copybox', readonly: true, hidden: true });
  const copyBtn = h('button', {
    type: 'button', text: t('copyRep'), onclick: () => {
      const txt = reportText(reps);
      const fallback = () => { box.hidden = false; box.value = txt; box.focus(); box.select(); };
      try { navigator.clipboard.writeText(txt).then(() => toast(t('copied')), fallback); } catch (e) { fallback(); }
    },
  });
  el.replaceChildren(
    h('div', { class: 'sv-h' }, t('savedT') + ' ' + favs.length),
    ol,
    h('div', { class: 'sv-h' }, t('myRep') + ' ' + reps.length, reps.length ? copyBtn : null),
    reps.length
      ? h('ul', { class: 'rep-l' }, reps.map(([id, r]) => h('li', null, h('span', { text: BYID[id].n }), h('span', { text: r.r === 'ok' ? t('yes') : t('no') }))))
      : h('p', { class: 'note', text: t('repEmpty') }),
    box,
    h('p', { class: 'note', style: 'border-top:0;text-align:right', text: 'v' + VERSION + ' · ' + DATA.updated }));
}
function reportText(reps) {
  const lines = ['タバココ 報告 ' + new Date().toISOString().slice(0, 10)];
  for (const [id, r] of reps) {
    const s = BYID[id];
    lines.push([s.a === 'takatsuki' ? '高槻' : 'なんば', s.n, r.r === 'ok' ? '吸えた' : '吸えなかった', (r.t || '').slice(0, 16).replace('T', ' '), id].join(' | '));
  }
  return lines.join('\n');
}

// ---- 詳細
function renderDetail() {
  const s = BYID[S.detail], el = $('#detail');
  if (!s) { S.detail = null; el.hidden = true; return; }
  const d = dist(s), os = openState(s), cig = cigOf(s);
  const idx = FILTERED.indexOf(s);
  const faved = S.fav.has(s.i);
  const okEl = () => [h('span', { text: 'OK' }), icon(IC.check)];
  const smokeVal = v => v === 'ok' ? okEl() : v === 'room' ? t('cigRoom') : v === 'out' ? t('cigOut') : v === 'no' ? t('cigNo') : t('unk');
  const heat = (s.k === 'p' || s.seat === 'c' || s.seat === 'h') ? 'ok' : s.seat === 'n' ? (s.room === 'o' ? 'out' : 'room') : 'unk';
  const seat = s.k === 'p' ? t('seatPub') : s.seat === 'c' ? (s.sep ? t('seatSep') : t('seatAll')) : s.seat === 'h' ? (s.sep ? t('seatHeatSep') : t('seatHeat')) : s.seat === 'n' ? t('seatNone') : t('unk');
  const hoursTxt = s.h ? (S.lang === 'ko' ? (koHours(s) || s.h) : s.h) : t('unk');
  const my = S.rep[s.i];
  const infoTxt = t('st' + s.st) + (my ? ' · ' + t('myRep') + ': ' + (my.r === 'ok' ? t('yes') : t('no')) : '');
  const badge = os && os.open
    ? h('span', { class: 'badge on' }, h('i'), t('smokeNow'))
    : h('span', { class: 'badge off', text: os ? t('closed') : t('hoursUnk') });
  const stateTxt = os ? (os.open ? (os.allday ? t('h24') : t('until')(hm(os.until))) : (os.next != null ? t('opens')(hm(os.next)) : '')) : '';
  const place = s.ad || s.accRaw || (s.acc ? s.acc.map(a => stName(stationById(a[0])) + ' ' + t('walk')(a[1])).join(' / ') : '—');
  let big, right;
  if (d.kind === 'm') { big = [String(fmtM(d.m).replace(/k?m$/, '')), h('small', { text: fmtM(d.m).match(/k?m$/)[0] })]; right = t('walkApprox')(d.min); }
  else if (d.kind === 'walk') { big = [String(d.min), h('small', { text: t('minUnit') })]; right = t('walk')(d.min); }
  else if (d.kind === 'approx') { big = [h('small', { text: t('approx') }), String(d.min), h('small', { text: t('minUnit') })]; right = t('walkApprox')(d.min); }
  else { big = ['—']; right = ''; }
  const dest = s.p === 'x' ? s.ll[0] + ',' + s.ll[1] : s.n + ' ' + (s.ad ? '大阪府' + (s.a === 'namba' ? '大阪市' : '') + s.ad : (s.a === 'namba' ? '大阪 難波' : '大阪府高槻市'));
  const routeUrl = 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' + encodeURIComponent(dest);
  const repBtn = (val, label) => h('button', {
    type: 'button', 'aria-pressed': !!(my && my.r === val), text: label, onclick: () => {
      if (my && my.r === val) delete S.rep[s.i]; else S.rep[s.i] = { r: val, t: new Date().toISOString() };
      store.set('rep', S.rep); renderDetail();
    },
  });
  const cell = (dt, dd, cls, wide) => h('div', { class: wide ? 'wide' : null }, h('dt', { text: dt }), h('dd', { class: cls || null }, dd));
  const rows = [
    cell(t('cig'), smokeVal(cig), cig === 'ok' ? 'xl' : null),
    cell(t('heat'), smokeVal(heat), heat === 'ok' ? 'xl' : null),
    cell(t('seat'), seat),
    cell(t('cond'), s.cond ? t(s.cond) : t('unk')),
    cell(t('hours'), hoursTxt, 'sm', true),
    cell(t('addr'), [place, s.p === 't' ? h('div', { class: 'sub', style: 'font-size:11px;font-weight:500;color:#555555;margin-top:4px', text: t('approxPos') }) : null], 'sm', true),
    s.note ? cell(t('memo'), s.note, 'sm', true) : null,
    cell(t('info'), infoTxt, 'sm', true),
  ];
  const oldBody = el.querySelector('.ov-b');
  const keepY = (el.dataset.id === s.i && oldBody) ? oldBody.scrollTop : 0;
  el.dataset.id = s.i;
  el.replaceChildren(
    h('header', { class: 'dp-h' },
      h('button', { class: 'bk', type: 'button', onclick: back }, icon(IC.back), t('back')),
      h('span', { class: 'c', text: idx >= 0 ? pad(idx + 1) + ' / ' + pad(FILTERED.length) : '' }),
      h('button', {
        class: 'r', type: 'button', 'aria-pressed': faved, text: faved ? t('saved') : t('save'), onclick: () => {
          if (S.fav.has(s.i)) S.fav.delete(s.i); else S.fav.add(s.i);
          store.set('fav', [...S.fav]); renderDetail();
        },
      })),
    h('div', { class: 'ov-b' },
      h('section', { class: 'd-top' },
        h('div', { class: 'd-state' }, badge, stateTxt ? h('span', { class: 't', text: stateTxt }) : null, (() => { const c = chipOf(s); return h('span', { class: 'chip ' + c[0], text: c[1] }); })()),
        h('h1', { text: s.n }),
        h('p', { text: [s.g ? genreName(s.g) : null, s.tw || null].filter(Boolean).join(' · ') })),
      h('div', { class: 'd-dist' },
        h('p', { class: 'big' }, big),
        h('div', { class: 'r' },
          right ? h('b', { text: right }) : null,
          h('span', { text: t('from')(ORIGIN.label) + ' · ' + t('asOf')(NOW.label) }))),
      h('dl', { class: 'grid' }, rows),
      h('section', { class: 'd-rep' },
        h('h2', { text: t('askSmoked') }),
        h('div', { class: 'two' }, repBtn('ok', t('yes')), repBtn('ng', t('no'))),
        h('p', { text: t('repNote') }))),
    h('a', { class: 'd-route', href: routeUrl, target: '_blank', rel: 'noopener' },
      h('b', { text: t('route') }),
      h('span', null, right, icon(IC.arrow))));
  el.hidden = false;
  el.querySelector('.ov-b').scrollTop = keepY;
}
// ---- 検索
function allStations() { return DATA.areas.flatMap(a => a.stations); }
function stationById(id) { return allStations().find(x => x.id === id) || { ja: id, ko: id }; }
function renderSearch() {
  const el = $('#search');
  const body = h('div', { class: 'ov-b' });
  const input = h('input', { type: 'search', placeholder: t('ph'), 'aria-label': t('search'), value: S.q, enterkeyhint: 'search', autocomplete: 'off' });
  const apply = v => {
    const q = (v != null ? v : input.value).trim();
    S.q = q;
    if (q) { S.recent = [q, ...S.recent.filter(x => x !== q)].slice(0, 6); store.set('recent', S.recent); }
    go('list');
  };
  const sections = () => {
    const kids = [];
    if (S.geo !== 'denied' && S.geo !== 'none') kids.push(h('button', { class: 's-row', type: 'button', onclick: () => { locate(); go(''); } }, icon(IC.locate), t('nearMe')));
    kids.push(h('section', { class: 's-sec' }, h('h2', { text: t('area') }), h('div', { class: 'g2' },
      DATA.areas.map(a => h('button', { class: 'cell', type: 'button', 'aria-pressed': a.id === S.area, onclick: () => setArea(a.id) },
        h('span', { class: 'nm' }, a.id === S.area ? h('i') : null, a[S.lang]), h('small', { text: t('spots')(a.count) }))),
      ['umeda', 'tennoji'].map(k => h('button', { class: 'cell', type: 'button', disabled: true }, h('span', { class: 'nm', text: t(k) }), h('small', { text: t('soon') }))))));
    kids.push(h('section', { class: 's-sec' }, h('h2', { text: t('originT') }), h('div', { class: 'g2' },
      AREA.stations.map(st => h('button', { class: 'cell', type: 'button', 'aria-pressed': S.originMode === 'station' && currentStation().id === st.id, onclick: () => setStation(st.id) }, stName(st))))));
    kids.push(h('section', { class: 's-sec' }, h('h2', { text: t('genre') }), h('div', { class: 'g3' },
      GENRES.map(g => h('button', { class: 'cell', type: 'button', 'aria-pressed': S.genre === g, onclick: () => { S.genre = S.genre === g ? null : g; go('list'); } }, genreName(g))))));
    if (S.recent.length) kids.push(h('section', { class: 's-sec' },
      h('h2', null, t('recent'), h('button', { type: 'button', text: t('clearAll'), onclick: () => { S.recent = []; store.set('recent', []); fill(); } })),
      h('ul', { class: 'recent' }, S.recent.map(r => h('li', null, h('button', { type: 'button', text: r, onclick: () => apply(r) }))))));
    return kids;
  };
  const fill = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { body.replaceChildren(...sections()); return; }
    const res = DATA.spots.filter(s => s.a === S.area && textMatch(s, q)).slice(0, 60);
    res.forEach(s => { s._d = dist(s); s._os = openState(s); });
    res.sort((a, b) => a._d.m - b._d.m);
    const ol = h('ol', { class: 'rows' });
    fillRows(ol, res, t('noResult'));
    body.replaceChildren(ol);
  };
  input.addEventListener('input', fill);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
  el.replaceChildren(
    h('div', { class: 's-h' }, h('button', { class: 'sq', type: 'button', 'aria-label': t('back'), onclick: back }, icon(IC.back)), input),
    body);
  fill();
  el.hidden = false;
}
function setArea(id) {
  S.area = id; S.originMode = 'station'; S.genre = null; S.q = ''; sheetIds = null;
  setSel(null);
  store.set('area', id);
  const a = DATA.areas.find(x => x.id === id);
  if (map) map.jumpTo({ center: [a.center[1], a.center[0]], zoom: a.zoom });
  go('');
}
function setStation(id) {
  S.station[AREA.id] = id; S.originMode = 'station';
  store.set('station', S.station);
  const st = stationById(id);
  if (map && st.ll) map.jumpTo({ center: [st.ll[1], st.ll[0]], zoom: 16 });
  go('');
}

// ---- 地図の上の一覧
function renderSheet() {
  const el = $('#sheet');
  if (!sheetIds) { el.hidden = true; return; }
  const list = sheetIds.map(id => BYID[id]).filter(Boolean);
  list.forEach(s => { if (!s._d) s._d = dist(s); if (s._os === undefined) s._os = openState(s); });
  list.sort((a, b) => a._d.m - b._d.m || a.n.localeCompare(b.n, 'ja'));
  const tw = list.length && list.every(s => s.tw && s.tw === list[0].tw) ? list[0].tw + ' · ' : '';
  const ol = h('ol', { class: 'rows' });
  fillRows(ol, list);
  el.replaceChildren(
    h('div', { class: 'sheet-h' }, h('span', { text: tw + t('spots')(list.length) }),
      h('button', { type: 'button', 'aria-label': t('close'), text: '×', onclick: () => { sheetIds = null; renderSheet(); } })),
    ol);
  el.hidden = false;
}

// ------------------------------------------------------------ 地図
function makeImage(id) {
  const pr = Math.min(3, Math.max(2, Math.round(window.devicePixelRatio || 2)));
  const draw = (w, hh, fn) => {
    const c = document.createElement('canvas');
    c.width = w * pr; c.height = hh * pr;
    const x = c.getContext('2d');
    x.scale(pr, pr);
    fn(x);
    return { data: x.getImageData(0, 0, c.width, c.height), pr };
  };
  const box = (x, w, hh, bw) => { x.fillStyle = INK; x.fillRect(0, 0, w, hh); x.fillStyle = ACCENT; x.fillRect(bw, bw, w - 2 * bw, hh - 2 * bw); };
  const label = (x, txt, cx, cy, font, color) => { x.fillStyle = color; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cx, cy); };
  let m;
  if (id === 'pin') return draw(12, 12, x => box(x, 12, 12, 1.5));
  if ((m = id.match(/^pin-(\d+)$/))) return draw(22, 22, x => { box(x, 22, 22, 2); label(x, m[1], 11, 11.5, '800 10px ' + FONT, INK); });
  if ((m = id.match(/^cl-(\d+)$/))) {
    const w = m[1].length >= 3 ? 38 : m[1].length === 2 ? 30 : 26;
    return draw(w, 26, x => { box(x, w, 26, 2); label(x, m[1], w / 2, 13.5, '900 13px ' + FONT, INK); });
  }
  if ((m = id.match(/^st-(ja|ko)-(.+)$/))) {
    const st = allStations().find(z => z.id === m[2]);
    if (!st) return null;
    const txt = st[m[1]], font = '800 10px ' + FONT;
    const c0 = document.createElement('canvas').getContext('2d');
    c0.font = font;
    const w = Math.ceil(c0.measureText(txt).width) + 12;
    return draw(w, 18, x => { x.fillStyle = INK; x.fillRect(0, 0, w, 18); label(x, txt, w / 2, 9.5, font, '#ffffff'); });
  }
  return null;
}
const fc = feats => ({ type: 'FeatureCollection', features: feats });
function nameExpr() {
  return S.lang === 'ko' ? ['coalesce', ['get', 'name:ko'], ['get', 'name:ja'], ['get', 'name']] : ['coalesce', ['get', 'name:ja'], ['get', 'name']];
}
function initMap() {
  if (!window.maplibregl) return;
  try {
    map = new maplibregl.Map({
      container: 'map', style: 'map-style.json?v=' + VERSION, center: [AREA.center[1], AREA.center[0]], zoom: AREA.zoom,
      minZoom: 11, maxZoom: 19, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false,
    });
  } catch (e) { map = null; return; }
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
  map.on('styleimagemissing', e => {
    const img = makeImage(e.id);
    if (img && !map.hasImage(e.id)) map.addImage(e.id, img.data, { pixelRatio: img.pr });
  });
  map.on('load', () => {
    map.addSource('stations', { type: 'geojson', data: fc([]) });
    map.addLayer({ id: 'stations', type: 'symbol', source: 'stations', layout: { 'icon-image': ['get', 'img'], 'icon-allow-overlap': true } });
    map.addSource('spots', { type: 'geojson', data: fc([]), cluster: true, clusterRadius: 26, maxzoom: 20, clusterMaxZoom: 19 });
    map.addLayer({ id: 'clusters', type: 'symbol', source: 'spots', filter: ['has', 'point_count'], layout: { 'icon-image': ['concat', 'cl-', ['to-string', ['get', 'point_count']]], 'icon-allow-overlap': true } });
    map.addLayer({ id: 'pins', type: 'symbol', source: 'spots', filter: ['!', ['has', 'point_count']], layout: { 'icon-image': ['case', ['has', 'rank'], ['concat', 'pin-', ['get', 'rank']], 'pin'], 'icon-allow-overlap': true } });
    map.on('click', 'pins', e => {
      const sp = e.features[0] && BYID[e.features[0].properties.id];
      if (sp) { sheetIds = null; setSel(sp, { keepZoom: true }); go('s-' + sp.i, !!S.detail); }
    });
    map.on('click', e => {
      if (!S.sel && !S.detail) return;
      if (map.queryRenderedFeatures(e.point, { layers: ['pins', 'clusters'] }).length) return;
      if (S.detail) { back(); return; }
      setSel(null); render();
    });
    map.on('click', 'clusters', async e => {
      const f = e.features[0];
      if (!f) return;
      const src = map.getSource('spots'), cid = f.properties.cluster_id;
      try {
        const z = await src.getClusterExpansionZoom(cid);
        if (z <= 19 && map.getZoom() < z - 0.05) { map.easeTo({ center: f.geometry.coordinates, zoom: Math.min(19, z + 0.2) }); return; }
        const leaves = await src.getClusterLeaves(cid, 400, 0);
        sheetIds = leaves.map(l => l.properties.id);
        renderSheet();
      } catch (err) { /* 地図が切り替わった直後など */ }
    });
    for (const id of ['pins', 'clusters']) {
      map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; });
    }
    mapReady = true;
    if (S.sel) map.setFilter('pins', pinFilter());
    refreshMap();
  });
}
let lastMapKey = '';
function refreshMap() {
  if (!mapReady) return;
  const feats = [];
  let rank = 0;
  for (const s of FILTERED) {
    if (!s.ll) continue;
    const props = { id: s.i };
    if (rank < 9 && (s.p === 'x' || s.p === 'b')) props.rank = pad(++rank);
    feats.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [s.ll[1], s.ll[0]] }, properties: props });
  }
  const key = S.lang + '|' + S.area + '|' + feats.map(f => f.properties.id + (f.properties.rank || '')).join(',');
  if (key !== lastMapKey) {
    lastMapKey = key;
    map.getSource('spots').setData(fc(feats));
    map.getSource('stations').setData(fc(AREA.stations.map(st => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [st.ll[1], st.ll[0]] }, properties: { img: 'st-' + S.lang + '-' + st.id } }))));
    for (const id of ['label_waterway', 'label_water', 'label_place_small', 'label_place']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'text-field', nameExpr());
    }
  }
  if (S.me) {
    if (!meMarker) meMarker = new maplibregl.Marker({ element: h('div', { class: 'me', role: 'img', 'aria-label': t('here') }) }).setLngLat([S.me[1], S.me[0]]).addTo(map);
    else meMarker.setLngLat([S.me[1], S.me[0]]);
  }
}

// ------------------------------------------------------------ 現在地
async function initGeo() {
  if (!('geolocation' in navigator)) { S.geo = 'none'; return; }
  let st = 'prompt';
  try { st = (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (e) { /* 問い合わせできない端末は押したときに聞く */ }
  S.geo = st;
  $('#btn-locate').hidden = st === 'denied';
  if (st === 'granted') startWatch(false);
}
function startWatch(asked) {
  if (watchId != null) return;
  let first = true;
  watchId = navigator.geolocation.watchPosition(p => {
    const ll = [p.coords.latitude, p.coords.longitude];
    const moved = !S.me || hav(S.me, ll) > 12;
    S.me = ll;
    if (first) { first = false; onFirstFix(asked); return; }
    if (moved) render();
  }, err => {
    if (err.code === 1) { S.geo = 'denied'; $('#btn-locate').hidden = true; navigator.geolocation.clearWatch(watchId); watchId = null; }
    if (asked && first) toast(t('geoFail'));
  }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
}
function onFirstFix(asked) {
  const near = DATA.areas.map(a => [hav(S.me, a.center), a]).sort((x, y) => x[0] - y[0])[0];
  if (near[0] < 6000) {
    S.area = near[1].id; S.originMode = 'gps';
    store.set('area', S.area);
    render();
    if (map) map.easeTo({ center: [S.me[1], S.me[0]], zoom: 16 });
  } else {
    if (asked) toast(t('outOfArea'));
    render();
  }
}
function locate() {
  if (S.me) {
    const near = DATA.areas.map(a => [hav(S.me, a.center), a]).sort((x, y) => x[0] - y[0])[0];
    if (near[0] < 6000) { S.area = near[1].id; S.originMode = 'gps'; render(); if (map) map.easeTo({ center: [S.me[1], S.me[0]], zoom: 16 }); }
    else toast(t('outOfArea'));
    return;
  }
  if ('geolocation' in navigator) startWatch(true);
}

// ------------------------------------------------------------ 行き来
function go(hash, replace) {
  const cur = location.hash.replace(/^#/, '');
  if (cur === hash) { route(); return; }
  byGo = true;
  if (replace) { location.replace('#' + hash); return; }
  nav++;
  location.hash = hash;
}
function back() {
  if (nav > 0) { history.back(); return; }
  go(S.view === 'map' ? '' : S.view);
}
function route() {
  const x = location.hash.replace(/^#/, '');
  S.detail = null; S.searching = false;
  if (x.startsWith('s-') && BYID[x.slice(2)]) {
    // 詳細は地図の下に出す
    const sp = BYID[x.slice(2)];
    S.detail = sp.i; S.view = 'map';
    if (sp.a !== S.area) { S.area = sp.a; S.originMode = 'station'; store.set('area', S.area); compute(); if (map) map.jumpTo({ center: [AREA.center[1], AREA.center[0]], zoom: AREA.zoom }); }
    if (S.sel !== sp.i || !selMarker) setSel(sp);
  }
  else if (x === 'search') S.searching = true;
  else { S.view = (x === 'list' || x === 'saved') ? x : 'map'; }
  if (!S.searching) $('#search').hidden = true;
  render();
  if (S.view === 'map' && map && !S.detail && !S.searching) map.resize();
}
window.addEventListener('hashchange', () => { if (byGo) byGo = false; else nav = Math.max(0, nav - 1); route(); });

let toastT = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 3200);
}

// ------------------------------------------------------------ 起動
function bind() {
  $('#btn-lang').addEventListener('click', () => { S.lang = S.lang === 'ja' ? 'ko' : 'ja'; store.set('lang', S.lang); if (S.searching) $('#search').hidden = true; render(); });
  $('#btn-search').addEventListener('click', () => go('search'));
  $('#btn-area').addEventListener('click', () => go('search'));
  $('#f-cig').addEventListener('click', () => { S.cig = !S.cig; if (S.cig) S.heat = false; render(); });
  $('#f-heat').addEventListener('click', () => { S.heat = !S.heat; if (S.heat) S.cig = false; render(); });
  $('#f-open').addEventListener('click', () => { S.open = !S.open; render(); });
  $('#btn-locate').addEventListener('click', locate);
  $('#btn-zin').addEventListener('click', () => map && map.zoomIn());
  $('#btn-zout').addEventListener('click', () => map && map.zoomOut());
  for (const b of $('#tabs').children) b.addEventListener('click', () => go(b.dataset.tab === 'map' ? '' : b.dataset.tab));
  $('#toplist').addEventListener('scroll', e => { if (!S.detail && S.view === 'map') topY = e.target.scrollTop; }, { passive: true });
  $('#v-list').addEventListener('scroll', e => { if (S.view === 'list') listY = e.target.scrollTop; }, { passive: true });
}
async function start() {
  bind();
  const res = await fetch('data/spots.json', { cache: 'no-cache' });
  DATA = await res.json();
  try {
    const g = await (await fetch('data/geo.json', { cache: 'no-cache' })).json();
    for (const s of DATA.spots) { const e = s.ad && g[s.ad]; if (e && s.p !== 'x') { s.ll = [e[0], e[1]]; s.p = 'b'; } }
  } catch (e) { /* 緯度経度のファイルがまだ無くても動かす */ }
  // 同じ番地・同じビルで位置が重なった店は、小さな輪に並べて、拡大すれば1軒ずつ見えるようにする
  const stacks = new Map();
  for (const s of DATA.spots) {
    if (s.p !== 'b') continue;
    const k = s.ll[0] + ',' + s.ll[1];
    if (!stacks.has(k)) stacks.set(k, []);
    stacks.get(k).push(s);
  }
  for (const list of stacks.values()) {
    const n = list.length;
    if (n < 2) continue;
    const c = list[0].ll, r = Math.max(5, n * 9 / (2 * Math.PI));
    list.forEach((s, i) => {
      const th = 2 * Math.PI * i / n;
      s.ll = [c[0] + r * Math.cos(th) / 111320, c[1] + r * Math.sin(th) / (111320 * Math.cos(c[0] * Math.PI / 180))];
    });
  }
  for (const s of DATA.spots) BYID[s.i] = s;
  if (!DATA.areas.some(a => a.id === S.area)) S.area = DATA.areas[0].id;
  AREA = DATA.areas.find(a => a.id === S.area);
  initMap();
  route();
  initGeo();
  setInterval(() => { if (!document.hidden) render(); }, 60000);
}
start().catch(() => { $('#toplist').replaceChildren(h('li', { class: 'empty', text: 'データを読み込めませんでした。通信状況を確かめて、ページを開き直してください。' })); });
})();
