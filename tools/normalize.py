"""One-off: converts scraped kohani.com.ua data into clean content JSON (src/data/).
Facts are taken verbatim from the original site; only formatting is normalized."""
import json, re, sys, html
S = sys.argv[1] if len(sys.argv) > 1 else './.scrape/data'
OUT = '/home/user/kohani/src/data'
P = json.load(open(f'{S}/products.json')); L = json.load(open(f'{S}/listing.json'))
V = json.load(open(f'{S}/variants.json')); IM = json.load(open(f'{S}/imgmeta.json'))
CI = json.load(open(f'{S}/categories.json')); PG = json.load(open(f'{S}/pages.json'))

# ---------- categories ----------
CATS = [
 # slug(path), name, gender, parent, short name for nav
 ('lofery', 'Жіночі лофери', 'w', None, 'Лофери'),
 ('lofery/marsala', 'Марсала', 'w', 'lofery', 'Марсала'),
 ('lofery/loretto', 'Мерієль', 'w', 'lofery', 'Мерієль'),
 ('lofery/lora', 'Аврора', 'w', 'lofery', 'Аврора'),
 ('lofery/lora-sabo', 'Лора сабо', 'w', 'lofery', 'Лора сабо'),
 ('liuso', 'Люссо', 'w', 'lofery', 'Люссо'),
 ('iva', 'Іва', 'w', 'lofery', 'Іва'),
 ('cherevyky', 'Черевики', 'w', None, 'Черевики'),
 ('choboty', 'Чоботи', 'w', None, 'Чоботи'),
 ('kozaky', 'Козаки', 'w', None, 'Козаки'),
 ('uhhi', 'Уггі', 'w', None, 'Уггі'),
 ('kedy', 'Жіночі кеди', 'w', None, 'Кеди'),
 ('tufli', 'Жіночі туфлі', 'w', None, 'Туфлі'),
 ('bosonizhky', 'Жіночі босоніжки', 'w', None, 'Босоніжки'),
 ('tapky', 'Жіночі капці', 'w', None, 'Капці'),
 ('odiah', 'Одяг', 'w', None, 'Одяг'),
 ('zhylety', 'Жилети', 'w', 'odiah', 'Жилети'),
 ('kurtky', 'Куртки', 'w', 'odiah', 'Куртки'),
 ('briuky', 'Штани та брюки', 'w', 'odiah', 'Штани'),
 ('palto', 'Пальто', 'w', 'odiah', 'Пальто'),
 ('lora-vysoka', 'Чоловічі лофери', 'm', None, 'Лофери'),
 ('kedy/1140', 'Чоловічі кеди', 'm', None, 'Кеди'),
 ('krosivky', 'Чоловічі кросівки', 'm', None, 'Кросівки'),
 ('kaptsi', 'Чоловічі сабо', 'm', None, 'Сабо'),
 ('kaptsi/1145', 'Чоловічі капці', 'm', None, 'Капці'),
]
CATIMG = {'kedy/1140':'kedy-m','kaptsi/1145':'kaptsi-m','lofery/loretto':'loretto','lofery/marsala':'marsala','lofery/lora':'lora','lofery/lora-sabo':'lora-sabo'}

def clean_html(h):
    h = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', h, flags=re.S)
    h = re.sub(r'<!--.*?-->', '', h, flags=re.S)
    h = re.sub(r'\s(class|style|id|dir|data-[\w-]+|align|width|height|border|cellpadding|cellspacing|target|rel)="[^"]*"', '', h)
    h = re.sub(r'</?(span|div|font|section)[^>]*>', '', h)
    h = re.sub(r'<p>\s*(&nbsp;|\s|<br\s*/?>)*\s*</p>', '', h)
    h = h.replace('&nbsp;', ' ')
    h = re.sub(r'<h1[^>]*>.*?</h1>', '', h, flags=re.S)
    h = re.sub(r'href="https?://kohani\.com\.ua(/[^"]*)"', r'href="\1"', h)
    h = re.sub(r'\n\s*\n+', '\n', h)
    return h.strip()

cats = []
for slug, name, g, parent, short in CATS:
    d = CI.get(slug, {}).get('desc', '')
    cats.append({'slug': slug, 'name': name, 'short': short, 'gender': g, 'parent': parent,
                 'img': CATIMG.get(slug, slug), 'seo': clean_html(d) if d else ''})
catmap = {c['slug']: c for c in cats}

# ---------- colors ----------
COLORS = {  # display -> (hex, family)
 'чорний': ('#1c1819', 'Чорний'), 'шоколад': ('#4b3127', 'Коричневий'), 'пісок': ('#cdb99c', 'Бежевий'),
 'касторо': ('#87766a', 'Касторо'), 'графіт': ('#4b4b4e', 'Сірий'), 'молоко': ('#efe8dc', 'Молочний'),
 'синій': ('#202b45', 'Синій'), 'айворі': ('#ece2cf', 'Молочний'), 'сіро-бежевий': ('#bcb1a2', 'Бежевий'),
 'коньяк': ('#8b4c2b', 'Коричневий'), 'бежевий': ('#d5c1a3', 'Бежевий'), 'блакитний': ('#a8bfd6', 'Синій'),
 'сірий': ('#9a9997', 'Сірий'), 'хакі': ('#6a6848', 'Хакі'), 'металік': ('#a7a8ac', 'Сірий'),
 'капучино': ('#a17f66', 'Коричневий'), 'коричневий': ('#6a4431', 'Коричневий'), 'мокко': ('#7a5a49', 'Коричневий'),
 'світло-сірий': ('#c9c6c1', 'Сірий'), 'какао': ('#6c4b40', 'Коричневий'), 'темно-сірий': ('#5a5a5b', 'Сірий'),
 'смок': ('#8c8984', 'Сірий'), 'кофейний': ('#6e4d37', 'Коричневий'),
}
FAMILY_HEX = {'Чорний':'#1c1819','Коричневий':'#5a3a2c','Бежевий':'#cdb99c','Касторо':'#87766a','Сірий':'#8f8f91','Молочний':'#efe8dc','Синій':'#2a3756','Хакі':'#6a6848'}
COLOR_ALIASES = {'navi':'синій','темно-синій':'синій','пісочний':'пісок','кастор':'касторо','кофейний':'шоколад','сірий/світлий':'світло-сірий'}

# manual display overrides: id -> (model, color, material)
OVR = {
 2658: ('Уггі «Gaide»', 'чорний', 'замша'), 2748: ('Уггі «Gaide»', 'пісок', 'замша'),
 3361: ('Кросівки «Пол»', 'чорний', 'флотар'), 3701: ('Лофери «Лора»', 'металік', 'замша'),
 3581: ('Сабо', 'графіт', 'замша'), 3587: ('Сабо', 'касторо', None), 3593: ('Сабо', 'смок', None),
 3599: ('Сабо', 'чорний', None), 3707: ('Сабо', 'пісок', 'замша'), 3713: ('Сабо', 'капучино', 'замша'),
 3719: ('Сабо', 'чорний', 'шкіра з тисненням під рептилію'), 4353: ('Сабо', 'чорний', 'шкіра з тисненням «кроко»'),
 3725: ('Капці «Степ»', 'коричневий', 'шкіра з тисненням під рептилію'),
 3732: ('Капці «Степ»', 'шоколад', 'шкіра з тисненням під рептилію'),
 4005: ('Капці «Степ-2»', None, 'шкіра з тисненням «кроко»'), 4008: ('Капці «Степ-2»', 'чорний', 'шкіра'),
 4349: ('Капці «Степ-2»', 'чорний', 'нубук з тисненням під рептилію'),
 4937: ('Кросівки «Річі»', 'чорний', 'натуральний велюр'),
 4514: ('Жилет «Мона»', 'чорний', None), 4516: ('Жилет «Мона»', 'блакитний', None), 4930: ('Жилет «Мона»', 'молоко', None),
 3809: ('Джинси «ERE»', 'блакитний', 'котон'), 3462: ('Жилетка укорочена', 'молоко', None), 3468: ('Жилетка укорочена', 'чорний', None),
 3460: ('Жилетка «Лора»', 'бежевий', None), 3478: ('Жилетка «Лора»', 'сірий', None),
 5183: ('Бомбер «ALMA»', 'чорний', 'штучне хутро'), 5178: ('Пальто «Глорія»', 'графіт', None), 5180: ('Куртка «Куліса»', 'молоко', None),
 5167: ('Кеди «Олівер»', 'сірий', 'повсть та шкіра'), 4508: ('Кеди «Блю Арт»', 'чорний', 'шкіра під рептилію'),
 4763: ('Лофери «Марсала»', 'пісок', 'замша'), 5218: ('Кеди «Емоджі»', 'чорний', 'замша'),
 4510: ('Туфлі «Ебігейл»', 'чорний', 'замша'), 4517: ('Лофери «Іва»', 'чорний', 'велюр'), 4625: ('Лофери «Іва»', 'чорний', 'шкіра'),
 5001: ('Черевики «Гала»', 'світло-сірий', 'замша'),
}
MAT_NORM = {'замш':'замша','натуральна замша':'замша','натуральна шкіра':'шкіра','натуральний велюр':'велюр','флотар':'шкіра флотар'}

def norm_color(c):
    c = c.strip().lower()
    return COLOR_ALIASES.get(c, c)

def parse_name(id, h1):
    if id in OVR: return OVR[id]
    n = h1.replace('"', '"')
    n = re.sub(r',\s*(\d{2}|one size|XS/S|XS|S|M)\s*$', '', n).strip()
    parts = [x.strip() for x in n.split(',')]
    model = parts[0]
    color = None; mat = None
    for x in parts[1:]:
        m = re.match(r'(?:колір|кольору)\s+(.+)', x)
        if m: color = m.group(1); continue
        m = re.match(r'(.+?)\s+кольору', x)
        if m: color = m.group(1); continue
        if mat is None and re.search(r'замш|шкір|велюр|тканин|повст|вовн', x) and 'підклад' not in x and 'утеплювач' not in x:
            mat = x
    m = re.match(r'(.+?)\s+(\S+?)ого кольору$', model)
    if m: model = m.group(1); color = color or m.group(2)+'ий'
    # quote proper names: "Черевики Міріам" -> "Черевики «Міріам»"
    model = re.sub(r'"\s*([^"]+?)\s*"', r'«\1»', model)
    model = model.replace('"', '')
    m = re.match(r'^(Лофери|Кеди|Черевики|Кросівки|Туфлі|Уггі|Чоботи)\s+([А-ЯІЇЄҐA-Z][\w\-ʼ’]+)$', model)
    if m and m.group(2) not in ('високі',): model = f'{m.group(1)} «{m.group(2)}»'
    if color: color = color.replace('чорного','чорний').replace('пісочного','пісок')
    if mat: mat = MAT_NORM.get(mat.lower(), mat.lower())
    return model, color, mat

listing = {c['id']: c for c in L['katalog']}
order = [c['id'] for c in L['katalog']]
prod_cat = {}
for k, v in L.items():
    if k == 'katalog': continue
    for c in v: prod_cat[c['id']] = k

def price(s):
    s = re.sub(r'[^\d]', '', s or '')
    return int(s) if s else None

LINING_NORM = {'Шкіра':'Шкіра','Без підкладки':'Без підкладу','Без підкладу':'Без підкладу','Вовняний утеплювач':'Вовняний утеплювач','Хутро':'Хутро','Шкіра + спонж':'Шкіра + спонж'}
SKIP_FEATS = {'Ціна', 'Кількість', 'Розмір', 'Підклад', 'Матеріал підкладки'}
FEAT_RENAME = {'Основний матеріал': 'Матеріал верху', 'Матеріал': 'Матеріал'}
VAL_NORM = {'Замш': 'Замша', 'Шкіра': 'Шкіра', 'Navi': 'Синій', 'Onesize': 'One size'}

products = []
for rank, id in enumerate(order):
    p = P[str(id)]; lc = listing[id]
    model, color, mat = parse_name(id, p['h1'])
    fcolor = p.get('color') or ''
    if not color and fcolor and fcolor != 'Не вказано': color = fcolor
    color = norm_color(color or (fcolor if fcolor != 'Не вказано' else ''))
    feats = []
    upper = None
    seen = set()
    for k, v in p.get('feats', []):
        k = FEAT_RENAME.get(k, k)
        if k in SKIP_FEATS or not v or v == 'Не вказано': continue
        v = VAL_NORM.get(v, v)
        if k == 'Колір': v = v if v != 'Navi' else 'Синій'
        if k == 'Матеріал верху': upper = v
        key = (k, v)
        if key in seen: continue
        seen.add(key); feats.append([k, v])
    if not mat and upper: mat = upper.lower()
    if mat: mat = MAT_NORM.get(mat, mat); mat = re.sub(r'\bзамш\b', 'замша', mat)
    sizes = []
    lin_opts = []
    for m in p['mods']:
        labels = [o['label'] for o in m['options'] if o['label']]
        if m['title'].startswith('Розмір'): sizes = labels
        else: lin_opts = [LINING_NORM.get(x, x) for x in labels]
    active_lining = None
    for m in p['mods']:
        if not m['title'].startswith('Розмір'):
            for o in m['options']:
                if o['active']: active_lining = LINING_NORM.get(o['label'], o['label'])
    p0 = price(p['price'])
    variants = []
    if str(id) in V:
        for v in V[str(id)]:
            variants.append({'lining': LINING_NORM.get(v['lining'], v['lining']), 'price': price(v['price'])})
    elif lin_opts:
        variants = [{'lining': lin_opts[0], 'price': p0}]
    # default variant = the catalogue item itself
    if variants and active_lining:
        variants.sort(key=lambda v: (v['lining'] != active_lining))
    n_img = min(len(p.get('gallery2') or []), 8) or 1
    imgs = []
    for i in range(n_img):
        meta = IM.get(f'{id}-{i}')
        if meta and 'err' not in meta: imgs.append({'w': meta['w'], 'h': meta['h']})
    cat = prod_cat[id]
    c = catmap[cat]
    gender = c['gender']
    family = COLORS.get(color, (None, None))[1]
    hexv = COLORS.get(color, (None, None))[0]
    old = price(lc['oldp'][0]) if lc.get('oldp') else None
    desc = clean_html(p.get('descHtml') or '')
    material_family = None
    ml = (mat or '').lower()
    if 'замш' in ml or 'нубук' in ml: material_family = 'Замша'
    elif 'велюр' in ml: material_family = 'Велюр'
    elif 'шкір' in ml or 'флотар' in ml: material_family = 'Шкіра'
    elif ml: material_family = 'Інше'
    display = model + (f', {color}' if color else '')
    title_full = display + (f', {mat}' if mat else '')
    products.append({
        'id': id, 'path': p['path'], 'sku': p['sku'], 'rank': rank,
        'model': model, 'color': color, 'colorHex': hexv, 'colorFamily': family,
        'material': mat, 'materialFamily': material_family,
        'name': title_full, 'origTitle': p['h1'],
        'cat': cat, 'gender': gender, 'price': p0, 'oldPrice': old,
        'sizes': sizes, 'variants': variants, 'small': 'Маломірна' in (lc.get('cardText') or ''),
        'features': feats, 'desc': desc, 'imgs': imgs,
        'metaTitle': p.get('title', ''), 'metaDesc': p.get('metaDesc', ''),
        'avail': p.get('avail') or 'В наявності',
    })

# products without photos go last
products.sort(key=lambda p: (not p['imgs'], p['rank']))
for i, p in enumerate(products): p['rank'] = i
# siblings by model + gender
groups = {}
for pr in products: groups.setdefault((pr['gender'], pr['model']), []).append(pr['id'])
for pr in products: pr['siblings'] = [i for i in groups[(pr['gender'], pr['model'])] if i != pr['id']]

# ---------- blog ----------
BLOG = [
 ('kleiovi-systemy-na-vodnii-osnovi-kohani', '2026-08-01', None),
 ('materialy-u-vyrobnytstvi-vzuttia', '2026-08-01', None),
 ('erp-na-vzuttievomu-vyrobnytstvi', '2026-08-01', None),
 ('kolodka-prykhovana-arkhitektura-vzuttia', '2026-08-01', None),
 ('yak-kohani-stvoriuie-yakist-vzuttia', '2026-08-01', None),
 ('yak-pravylno-dohliadaty-za-vzuttiam-porady-dlia-dovhovichnosti-ta-idealnoho-vyhliadu', '2025-12-17', 'care'),
 ('yak-pravylno-obyraty-vzuttia-onlain-holovni-porady-ta-osoblyvosti', '2025-12-17', 'online'),
 ('yak-pravylno-robyty-zamiry-stopy', '2025-12-17', 'measure'),
]
blog = []
for slug, date, img in BLOG:
    a = PG[slug]
    body = clean_html(a['html'])
    text = re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', body)).strip()
    blog.append({'slug': slug, 'title': a['h1'], 'date': date, 'img': img, 'metaTitle': a['title'], 'metaDesc': a.get('metaDesc') or text[:160],
                 'excerpt': text[:220].rsplit(' ', 1)[0] + '…', 'html': body, 'minutes': max(2, round(len(text.split()) / 180))})

privacy = clean_html(PG['privacypolicy']['html'])
json.dump({'categories': cats, 'products': products, 'colorFamilies': FAMILY_HEX}, open(f'{OUT}/catalog.json', 'w'), ensure_ascii=False, indent=1)
json.dump(blog, open(f'{OUT}/blog.json', 'w'), ensure_ascii=False, indent=1)
open(f'{OUT}/privacy.html', 'w').write(privacy)
print(len(products), 'products;', len(blog), 'posts')
from collections import Counter
print(Counter(p['colorFamily'] for p in products)); print(Counter(p['materialFamily'] for p in products))
for p in products: 
    if not p['color'] or not p['colorFamily'] or not p['imgs']: print('CHECK', p['id'], p['name'], p['color'], len(p['imgs']))
