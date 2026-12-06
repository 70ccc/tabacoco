#!/usr/bin/env python3
"""シートから取り出した行（tools/src）を、アプリが読む data/spots.json に変換する。"""
import json, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
OUT = os.path.join(HERE, '..', 'data', 'spots.json')
UPDATED = '2026-12-07'

# ---------------------------------------------------------------- 駅
STATIONS = [
    # id, 日本語, 한국어, lat, lng, エリア, 住所や案内文での呼び方
    ('jr-takatsuki', 'JR高槻駅', 'JR 다카쓰키역', 34.8512, 135.617016, 'takatsuki', ['JR高槻駅', '高槻駅']),
    ('hk-takatsukishi', '阪急高槻市駅', '한큐 다카쓰키시역', 34.849905, 135.623265, 'takatsuki', ['阪急高槻市駅', '高槻市駅']),
    ('jr-settsutonda', 'JR摂津富田駅', 'JR 셋쓰톤다역', 34.837729, 135.59336, 'takatsuki', ['JR摂津富田駅', '摂津富田駅']),
    ('hk-tonda', '阪急富田駅', '한큐 톤다역', 34.835207, 135.592721, 'takatsuki', ['阪急富田駅', '富田駅']),
    ('namba', 'なんば駅', '난바역', 34.666316, 135.500277, 'namba', ['なんば駅', '難波駅']),
    ('nankai-namba', '南海なんば駅', '난카이 난바역', 34.66357, 135.501949, 'namba', ['南海難波駅', '南海なんば駅']),
    ('osaka-namba', '大阪難波駅', '오사카난바역', 34.667113, 135.499144, 'namba', ['大阪難波駅']),
    ('jr-namba', 'JR難波駅', 'JR 난바역', 34.666438, 135.495265, 'namba', ['JR難波駅']),
    ('nipponbashi', '日本橋駅', '닛폰바시역', 34.667146, 135.506635, 'namba', ['日本橋駅']),
    ('kintetsu-nipponbashi', '近鉄日本橋駅', '긴테쓰 닛폰바시역', 34.666949, 135.505818, 'namba', ['近鉄日本橋駅']),
    ('shinsaibashi', '心斎橋駅', '신사이바시역', 34.675012, 135.50033, 'namba', ['心斎橋駅']),
    ('daikokucho', '大国町駅', '다이코쿠초역', 34.656075, 135.4978, 'namba', ['大国町駅']),
    ('ebisucho', '恵美須町駅', '에비스초역', 34.65508, 135.505575, 'namba', ['恵美須町駅']),
    ('sakuragawa', '桜川駅', '사쿠라가와역', 34.668427, 135.488839, 'namba', ['桜川駅']),
    ('nagahoribashi', '長堀橋駅', '나가호리바시역', 34.674645, 135.506357, 'namba', ['長堀橋駅']),
    ('ashiharabashi', '芦原橋駅', '아시하라바시역', 34.658608, 135.48924, 'namba', ['芦原橋駅']),
]
ST_POS = {s[0]: (s[3], s[4]) for s in STATIONS}
ALIASES = sorted(((a, s[0]) for s in STATIONS for a in s[6]), key=lambda x: -len(x[0]))

AREAS = [
    {'id': 'takatsuki', 'ja': '高槻', 'ko': '다카쓰키', 'pref_ja': '大阪', 'pref_ko': '오사카',
     'center': [34.8506, 135.6202], 'zoom': 15.0},
    {'id': 'namba', 'ja': 'なんば', 'ko': '난바', 'pref_ja': '大阪', 'pref_ko': '오사카',
     'center': [34.6663, 135.5012], 'zoom': 15.0},
]

# 場所がはっきりしている喫煙所（駅からの位置で置いた）
MANUAL_POS = {
    'JR高槻駅北側公衆喫煙所': (34.85225, 135.61665),
    'JR高槻駅南側公衆喫煙所': (34.85015, 135.61872),
    '阪急高槻市駅北側公衆喫煙所': (34.85027, 135.62300),
}

# 高槻：シートにあとから足した行と直した行
TAKATSUKI_EXTRA = [
    ['JR高槻駅北側公衆喫煙所', '喫煙所', '誰でも', '紙巻（加熱式は記載なし）', '密閉型の喫煙所', '毎日 5:00～翌1:00', '高槻市芥川町1丁目1 JR高槻駅北側（北口デッキの階段下、公衆トイレ付近）', '屋外', '公共喫煙所（市設置）', '現地で確認済み', '', UPDATED, '公共喫煙所', None],
    ['JR高槻駅南側公衆喫煙所', '喫煙所', '誰でも', '記載なし', '密閉型の喫煙所（2026年3月16日にデッキ上から地上へ移設）', '毎日 5:00～翌1:00', '高槻市紺屋町 JR高槻駅南側デッキ下の地上（グリーンプラザ3号館前の駐輪場あたり）', '屋外', '公共喫煙所（市設置）', '現地で確認済み', '', UPDATED, '公共喫煙所', None],
    ['阪急高槻市駅北側公衆喫煙所', '喫煙所', '誰でも', '記載なし', '密閉型の喫煙所（駅南側の喫煙所は2026年3月10日に廃止され、ここに統合）', '毎日 5:00～翌1:00', '高槻市北園町 阪急高槻市駅北側（バス乗り場の裏、みずほ銀行の南側あたり）', '屋外', '公共喫煙所（市設置）', '現地で確認済み', '', UPDATED, '公共喫煙所', None],
    ['RITZ高槻店 誰でも喫煙所', '喫煙所', '誰でも', '紙巻（加熱式は記載なし）', 'パチンコ店の、誰でも使える喫煙所', None, '高槻市紺屋町1-1 グリーンプラザたかつき1号館', '記載なし', None, '要確認', '', UPDATED, 'パチンコ店', None],
    ['プレミアSLOT LAB高槻店 誰でも喫煙所（屋内）', '喫煙所', '誰でも', '紙巻（加熱式は記載なし）', 'パチンコ店の、誰でも使える喫煙所', None, '高槻市芥川町1-8-27', '屋内', None, '要確認', '', UPDATED, 'パチンコ店', None],
    ['高槻阪急スクエア 6階喫煙室（駐車場連絡通路付近）', '喫煙所', '記載なし', '記載なし', '商業施設の喫煙室', None, '高槻市白梅町4-1 高槻阪急スクエア6階', '屋内', None, '要確認', '', UPDATED, '商業施設', None],
    ['ドトールコーヒーショップ JR高槻南口店', '店・施設', '店舗利用者のみ', '紙巻・加熱式', '喫煙室（席では吸えない）', '月～土 7:30～21:00、日祝 8:00～21:00', '高槻市紺屋町1-1 グリーンプラザたかつき1号館2階', '屋内', None, '未確認', '', UPDATED, 'カフェ', None],
]

GENRE_KO = {
    '居酒屋': '이자카야', 'バー': '바', '焼肉': '야키니쿠', '和食': '일식', 'ダイニングバー': '다이닝바',
    'イタリアン': '이탈리안', 'お好み焼き': '오코노미야키', 'カラオケ': '노래방', 'カフェ': '카페', '洋食': '양식',
    'ラーメン': '라멘', '中華': '중식', '創作料理': '창작요리', '焼き鳥': '야키토리',
    'イタリアン・フレンチ': '이탈리안·프렌치', '韓国料理': '한식', 'お好み焼き・もんじゃ': '오코노미야키·몬자야키',
    '串カツ': '쿠시카츠', 'シーシャ': '시샤', 'エスニック': '에스닉', 'ネットカフェ': '넷카페', '寿司': '스시',
    'ダーツバー': '다트바', 'パーティースペース': '파티룸', 'カフェ・ダイニング': '카페·다이닝', 'カフェ・バー': '카페·바',
    '各国料理': '세계요리', '焼肉・海鮮': '야키니쿠·해산물', '立ち飲み': '선술집', 'ビュッフェ': '뷔페',
    'パチンコ店': '파친코', '商業施設': '상업시설', '公共喫煙所': '공공 흡연소',
}

# ---------------------------------------------------------------- 住所 → 町の代表点
KAN = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9}


def kan2int(s):
    if s == '十':
        return 10
    if s.startswith('十'):
        return 10 + KAN[s[1]]
    if s.endswith('十'):
        return KAN[s[0]] * 10
    if '十' in s:
        a, b = s.split('十')
        return KAN[a] * 10 + KAN[b]
    return KAN[s]


def load_towns(city):
    idx = {}
    for t in json.load(open(os.path.join(SRC, 'towns', city + '.json'), encoding='utf-8')):
        name = re.sub(r'^大字', '', t['town'])
        m = re.match(r'^(.*?)([一二三四五六七八九十]+)丁目$', name)
        base, ch = (m.group(1), kan2int(m.group(2))) if m else (name, 0)
        idx.setdefault(base, {}).setdefault(ch, []).append((float(t['lat']), float(t['lng'])))
    for base in idx:
        for ch in idx[base]:
            pts = idx[base][ch]
            idx[base][ch] = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
    return idx


TOWNS = {c: load_towns(c) for c in ['高槻市', '大阪市中央区', '大阪市浪速区', '大阪市西区', '大阪市天王寺区']}


def nfkc(s):
    return unicodedata.normalize('NFKC', s)


def geocode_town(addr):
    """住所 → (市区, 町名ラベル, (lat,lng)) 。町まで分からなければ None"""
    a = nfkc(addr).replace('大阪府', '').strip()
    city = None
    for c in ['高槻市', '大阪市中央区', '大阪市浪速区', '大阪市西区', '大阪市天王寺区']:
        short = c.replace('大阪市', '')
        if a.startswith(c):
            city, a = c, a[len(c):]
            break
        if c != '高槻市' and a.startswith(short):
            city, a = c, a[len(short):]
            break
    if not city:
        return None
    a = a.strip()
    idx = TOWNS[city]
    for base in sorted(idx, key=len, reverse=True):
        if not a.startswith(base):
            continue
        rest = a[len(base):]
        chs = idx[base]
        m = re.match(r'(\d+)\s*(丁目|[-‐－ー−―]|番|の)?', rest)
        has_chome = any(k > 0 for k in chs)
        if has_chome and m and int(m.group(1)) in chs:
            ch = int(m.group(1))
            return city, f'{base}{ch}丁目', chs[ch]
        if 0 in chs and (rest == '' or rest[0].isdigit() or rest[0] in ' （('):
            return city, base, chs[0]
        if has_chome and not (rest and rest[0].isdigit()):
            pts = [v for k, v in chs.items() if k > 0]
            return city, base, (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
    return None


# ---------------------------------------------------------------- 駅からの案内文
def parse_access(text):
    out = []
    if not text:
        return out
    for part in re.split(r'[／/、]', text):
        p = part.strip()
        if not p or '車' in p or 'バス' in p:
            continue
        mins = None
        m = re.search(r'徒歩約?(\d+)分', p)
        if m:
            mins = int(m.group(1))
        elif 'すぐ' in p or '直結' in p:
            mins = 1
        else:
            m = re.search(r'([\d,]+)m', p)
            if m:
                mins = max(1, round(int(m.group(1).replace(',', '')) / 80))
        work = p
        found = []
        for alias, sid in ALIASES:
            if alias in work:
                found.append(sid)
                work = work.replace(alias, '')
        if not found and re.match(r'^難波\s', p):
            found = ['namba']
        for sid in found:
            if mins is not None and not any(o[0] == sid for o in out):
                out.append([sid, mins])
    return out


# ---------------------------------------------------------------- 営業時間
DAYS = '月火水木金土日'


def day_mask(spec):
    s = spec.strip(' 　、・:：は')
    if s == '' or '毎日' in s:
        return 0x1FF
    s = s.replace('祝前日', 'P').replace('祝', 'H')
    mask, prev, rng = 0, None, False
    for ch in s:
        if ch in DAYS:
            d = DAYS.index(ch)
            if rng and prev is not None:
                x = prev
                while True:
                    mask |= 1 << x
                    if x == d:
                        break
                    x = (x + 1) % 7
            else:
                mask |= 1 << d
            prev, rng = d, False
        elif ch == '~':
            rng = True
        elif ch == 'H':
            mask |= 1 << 7
        elif ch == 'P':
            mask |= 1 << 8
    return mask or 0x1FF


def parse_hours(text):
    """→ (表示用の文字列, [[曜日ビット, 開店(分), 閉店(分)], ...] または None)"""
    if not text:
        return None, None
    t = text.replace('〜', '~').replace('～', '~')
    t = t.replace('（祝含む）', '・祝').replace('（祝除く）', '')
    t = re.sub(r'(\d{1,2})時(\d{1,2})分', lambda m: f'{m.group(1)}:{int(m.group(2)):02d}', t)
    t = re.sub(r'(\d{1,2})時(?!間)', r'\1:00', t)
    t = t.replace('終日', '24時間')
    disp = t.replace('~', '～')
    core = re.sub(r'（[^）]*）', '', t)
    rules, pos, cur = [], 0, 0x1FF
    for m in re.finditer(r'(翌)?(\d{1,2}):(\d{2})~(翌)?(\d{1,2}):(\d{2})|24時間', core):
        spec = core[pos:m.start()]
        if spec.strip(' 　、・'):
            cur = day_mask(spec)
        pos = m.end()
        if m.group(0) == '24時間':
            rules.append([cur, 0, 1440])
            continue
        o = int(m.group(2)) * 60 + int(m.group(3))
        c = int(m.group(5)) * 60 + int(m.group(6))
        if m.group(4) or c <= o:
            c += 1440
        rules.append([cur, o, c])
    return disp, (rules or None)


# ---------------------------------------------------------------- 喫煙の形
def classify(kind, tob, form):
    """→ seat: c=席で紙巻OK / h=席は加熱式のみ / n=席は禁煙 / u=不明,
         room: r=喫煙室あり / o=屋外や店外 / ''，sep: 分煙か, note: 補足"""
    tob = tob or ''
    form = form or ''
    note = ''
    m = re.search(r'（([^）]*)）', form)
    if m and not re.search(r'席では吸えない|店内は禁煙|席は禁煙|詳細の記載なし', m.group(1)):
        note = m.group(1)
    head = re.sub(r'（.*', '', form)
    heat_only = '加熱式のみ' in tob or '加熱式席' in tob or '部屋は加熱式' in tob
    if kind == '喫煙所':
        return 'c', '', False, note if head not in ('', '喫煙室') else note
    if head.startswith('全面喫煙可'):
        return ('h' if heat_only else 'c'), ('o' if (heat_only and '外' in form) else ''), False, note
    if head.startswith('分煙'):
        room = 'r' if '喫煙専用室' in form else ''
        return ('h' if heat_only else 'c'), room, True, note
    if head.startswith(('喫煙室', '喫煙専用室', '喫煙ブース', '席は禁煙')):
        return 'n', 'r', False, note
    if head.startswith(('テラス', '中庭', '店外', '敷地内')):
        return 'n', 'o', False, head
    if heat_only:
        return 'h', ('r' if ('喫煙所' in form or 'ブース' in form or '喫煙所' in tob) else ''), False, note
    return 'u', '', False, ''


COND = {'店舗利用者のみ': 'cust', '誰でも': 'any', '地下街利用者のみ': 'mall', '完全予約制': 'resv'}


def status_of(stage):
    s = stage or ''
    if '現地で確認' in s:
        return 'ok'
    if '公式' in s:
        return 'off'
    if '要確認' in s:
        return 'chk'
    return 'unv'


def build():
    spots = []
    # ---------- 高槻
    rows = json.load(open(os.path.join(SRC, 'takatsuki_rows.json'), encoding='utf-8'))
    access = dict(l.rstrip('\n').split('\t') for l in open(os.path.join(SRC, 'takatsuki_access.tsv'), encoding='utf-8') if '\t' in l)
    for r in rows:
        if r[0].startswith('屋台居酒屋 大阪 満マル 阪急高槻店'):
            r[6] = '高槻市高槻町20-13'
    rows = [r for r in rows if '設置予定' not in r[0]] + TAKATSUKI_EXTRA
    for i, r in enumerate(rows):
        spots.append(make('t%03d' % (i + 1), 'takatsuki', r, access.get((r[13] or '').replace('strJ', ''), '')))
    # ---------- なんば
    rows = json.load(open(os.path.join(SRC, 'namba_rows.json'), encoding='utf-8'))
    for i, r in enumerate(rows):
        is_hp = r[10] == 'ホットペッパー'
        spots.append(make('n%03d' % (i + 1), 'namba', r, r[6] if is_hp else '', addr_ok=not is_hp))
    return spots


def make(sid, area, r, access_text, addr_ok=True):
    name, kind, cond, tob, form, hours, addr, _io, _cat, stage, _src, _date, genre, _hp = (r + [None] * 14)[:14]
    seat, room, sep, note = classify(kind, tob, form)
    disp, rules = parse_hours(hours)
    s = {'i': sid, 'a': area, 'n': name, 'k': 'p' if kind == '喫煙所' else 's', 'seat': seat, 'st': status_of(stage)}
    if genre:
        s['g'] = genre
    if room:
        s['room'] = room
    if sep:
        s['sep'] = 1
    if note:
        s['note'] = note
    if cond in COND:
        s['cond'] = COND[cond]
    if disp:
        s['h'] = disp
    if rules:
        s['r'] = rules
    acc = parse_access(access_text)
    if acc:
        s['acc'] = acc
    elif access_text and not addr_ok:
        s['accRaw'] = access_text
    if addr_ok and addr:
        s['ad'] = addr
        g = geocode_town(addr)
        if name in MANUAL_POS:
            s['ll'] = [round(x, 6) for x in MANUAL_POS[name]]
            s['p'] = 'x'
            if g:
                s['tw'] = g[1]
        elif g:
            s['ll'] = [round(g[2][0], 6), round(g[2][1], 6)]
            s['p'] = 't'
            s['tw'] = g[1]
    if 'll' not in s and acc:
        s['ll'] = [ST_POS[acc[0][0]][0], ST_POS[acc[0][0]][1]]
        s['p'] = 's'
    return s


if __name__ == '__main__':
    spots = build()
    areas = []
    for a in AREAS:
        a = dict(a)
        a['stations'] = [{'id': s[0], 'ja': s[1], 'ko': s[2], 'll': [s[3], s[4]]} for s in STATIONS if s[5] == a['id']]
        a['count'] = sum(1 for s in spots if s['a'] == a['id'])
        areas.append(a)
    out = {'updated': UPDATED, 'areas': areas, 'genreKo': GENRE_KO, 'spots': spots}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    import collections
    print(len(spots), 'spots', os.path.getsize(OUT), 'bytes')
    for a in ('takatsuki', 'namba'):
        ss = [s for s in spots if s['a'] == a]
        print(a, len(ss), 'prec', dict(collections.Counter(s.get('p', '-') for s in ss)),
              'seat', dict(collections.Counter(s['seat'] + s.get('room', '') for s in ss)),
              'hours', sum(1 for s in ss if 'r' in s), 'rawhours-unparsed', [s['h'] for s in ss if 'h' in s and 'r' not in s][:5],
              'noacc', sum(1 for s in ss if 'acc' not in s))
