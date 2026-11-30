#!/usr/bin/env python3
"""
README art for Sherlang: dark glass cards lit by one violet rim light (the lab's stamp ink,
oklch(0.47 0.19 292)), the same on GitHub Light and
GitHub Dark, in an English and a Russian edition. GitHub shows README SVGs through <img>, which
blocks web fonts, so every file embeds WOFF2 subsets of exactly the glyphs it uses.

    pip install fonttools brotli pillow
    FONT_DIR=/path/to/google/fonts python3 scripts/readme-art.py

Fonts (all OFL, Google Fonts): Inter, JetBrains Mono, Noto Sans TC, Vazirmatn.
The lab picture frames scripts/art/lab-screenshot.jpg, a real 1440×940 capture of the demo.
Numbers on the cards are real analyze() output for the lab's case files.
"""
import base64
import io
import math
import os
from functools import lru_cache

from fontTools import subset as ftsubset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'readme')
FONT_DIR = os.environ.get('FONT_DIR', '/opt/sd-google-fonts')

INTER = 'inter/Inter[opsz,wght].ttf'
FACES = {
    'W': (INTER, {'wght': 700, 'opsz': 32}, 'sans-serif'),   # wordmark, big numbers
    'T': (INTER, {'wght': 620, 'opsz': 28}, 'sans-serif'),   # card titles
    'L': (INTER, {'wght': 640, 'opsz': 14}, 'sans-serif'),   # small caps labels
    'B': (INTER, {'wght': 400, 'opsz': 14}, 'sans-serif'),   # body
    'BM': (INTER, {'wght': 500, 'opsz': 14}, 'sans-serif'),  # chips, medium body
    'BS': (INTER, {'wght': 600, 'opsz': 14}, 'sans-serif'),  # highlights
    'M': ('jetbrainsmono/JetBrainsMono[wght].ttf', {'wght': 500}, 'monospace'),
    'TC': ('notosanstc/NotoSansTC[wght].ttf', {'wght': 650}, 'sans-serif'),
    'FA': ('vazirmatn/Vazirmatn[wght].ttf', {'wght': 650}, 'sans-serif'),
}

# The cards are the same dark glass on both themes; only the mat, shadows and loose text change.
S = dict(c0='#2a2a31', c1='#18181d', c2='#0d0d10', edge='#ffffff', edge_op=.085, hair_op=.07,
         title='#f5f5f7', text='#d9d9de', soft='#a1a1aa', mute='#71717a',
         acc='#9f86f5', glow='#7d3df3', acctext='#e1ddfe')
THEMES = {
    'light': dict(free_acc='#6239ba', mat='#f4f5f7', shadow=.22, free='#1f2328', free_soft='#59636e', free_line='#d8dee4', arrow='#8c959f'),
    'dark': dict(free_acc='#9f86f5', mat=None, shadow=.6, free='#f0f6fc', free_soft='#9198a1', free_line='#30363d', arrow='#6e7681'),
}


# ── Fonts ────────────────────────────────────────────────────────────────────
@lru_cache(None)
def face(fid):
    path, axes, _ = FACES[fid]
    f = TTFont(os.path.join(FONT_DIR, path))
    if 'fvar' in f:
        f = instancer.instantiateVariableFont(f, axes)
    buf = io.BytesIO()
    f.save(buf)
    return buf.getvalue()


@lru_cache(None)
def metrics(fid):
    f = TTFont(io.BytesIO(face(fid)))
    return f.getBestCmap(), f['hmtx'].metrics, f['head'].unitsPerEm


def width(text, fid, size, ls=0.0):
    cmap, hmtx, upm = metrics(fid)
    w = sum(hmtx[cmap[ord(c)]][0] if ord(c) in cmap else upm * .55 for c in text)
    return w * size / upm + ls * max(len(text) - 1, 0)


def fit(text, fid, size, maxw, ls=0.0, floor=.8):
    s = size
    while s > size * floor and width(text, fid, s, ls) > maxw:
        s -= .25
    return round(s, 2)


@lru_cache(None)
def woff2(fid, chars):
    font = TTFont(io.BytesIO(face(fid)))
    o = ftsubset.Options()
    o.flavor, o.layout_features, o.name_IDs, o.hinting, o.desubroutinize = 'woff2', ['*'], ['*'], False, True
    sub = ftsubset.Subsetter(o)
    sub.populate(text=chars + ' ')
    sub.subset(font)
    out = io.BytesIO()
    font.flavor = 'woff2'
    font.save(out)
    return base64.b64encode(out.getvalue()).decode()


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


# ── Canvas ───────────────────────────────────────────────────────────────────
class Art:
    M = 40

    def __init__(self, w, h, theme, label, mat=True):
        self.w, self.h, self.k, self.label = w, h, THEMES[theme], label
        self.theme, self.body, self.defs, self.used, self.n = theme, [], [], {}, 0
        if mat and self.k['mat']:
            self.add(f'<rect x="-18" y="-18" width="{w + 36}" height="{h + 36}" rx="28" fill="{self.k["mat"]}" filter="url(#soft)"/>')

    def id(self, p):
        self.n += 1
        return f'{p}{self.n}'

    def add(self, s):
        self.body.append(s)

    def text(self, x, y, s, fid, size, fill, anchor='start', ls=0, extra=''):
        self.used.setdefault(fid, set()).update(s)
        a = f' text-anchor="{anchor}"' if anchor != 'start' else ''
        l = f' letter-spacing="{ls}"' if ls else ''
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" font-family="\'{fid}\',{FACES[fid][2]}" font-size="{size}" fill="{fill}"{a}{l}{extra}>{esc(s)}</text>')

    def svg(self):
        k, M = self.k, self.M
        fonts = ''.join(f"@font-face{{font-family:'{f}';src:url(data:font/woff2;base64,{woff2(f, ''.join(sorted(c)))}) format('woff2')}}"
                        for f, c in sorted(self.used.items()))
        defs = f'''<style>{fonts}</style>
<filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="drop" x="-60%" y="-60%" width="220%" height="260%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="{k['shadow']}"/></filter>
<filter id="bloom" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="spark" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3"/></filter>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{S['c0']}"/><stop offset=".42" stop-color="{S['c1']}"/><stop offset="1" stop-color="{S['c2']}"/></linearGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".055"/><stop offset=".38" stop-color="#fff" stop-opacity=".012"/><stop offset=".385" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="topline" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="rim" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="{S['glow']}"/><stop offset=".3" stop-color="{S['glow']}" stop-opacity=".55"/><stop offset=".62" stop-color="{S['glow']}" stop-opacity="0"/></linearGradient>
<radialGradient id="ember" cx="0" cy="1" r="1"><stop offset="0" stop-color="{S['glow']}" stop-opacity=".2"/><stop offset=".55" stop-color="{S['glow']}" stop-opacity="0"/></radialGradient>
<linearGradient id="accline" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{k['free_acc']}" stop-opacity="0"/><stop offset=".5" stop-color="{k['free_acc']}"/><stop offset="1" stop-color="{k['free_acc']}" stop-opacity="0"/></linearGradient>'''
        W, H = self.w + 2 * M, self.h + 2 * M
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{esc(self.label)}">'
                f'<defs>{defs}{"".join(self.defs)}</defs><g transform="translate({M} {M})">{"".join(self.body)}</g></svg>')


# ── Vocabulary: glass cards, rim light, labels, chips, keycaps ───────────────
def card(a, x, y, w, h, r=16, glow=0.0):
    if glow:
        a.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="none" stroke="url(#rim)" stroke-width="9" opacity="{glow * .75:.2f}" filter="url(#bloom)"/>')
    a.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="url(#glass)" filter="url(#drop)"/>')
    if glow:
        a.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="url(#ember)" opacity="{glow:.2f}"/>')
    a.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="url(#gloss)"/>')
    a.add(f'<rect x="{x + .5}" y="{y + .5}" width="{w - 1}" height="{h - 1}" rx="{r - .5}" fill="none" stroke="{S["edge"]}" stroke-opacity="{S["edge_op"]}"/>')
    a.add(f'<line x1="{x + r}" y1="{y + .7}" x2="{x + w - r}" y2="{y + .7}" stroke="url(#topline)"/>')
    if glow:
        a.add(f'<rect x="{x + .6}" y="{y + .6}" width="{w - 1.2}" height="{h - 1.2}" rx="{r - .6}" fill="none" stroke="url(#rim)" stroke-width="1.5" opacity="{min(1, glow + .25):.2f}"/>')


def hair(a, x1, y, x2, op=None):
    a.add(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="#fff" stroke-opacity="{op or S["hair_op"]}"/>')


def vhair(a, x, y1, y2):
    a.add(f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{y2}" stroke="#fff" stroke-opacity="{S["hair_op"]}"/>')


def dot(a, x, y, lit=True):
    c = S['acc'] if lit else S['mute']
    if lit:
        a.add(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{c}" opacity=".55" filter="url(#spark)"/>')
    a.add(f'<circle cx="{x}" cy="{y}" r="2.8" fill="{c}"/>')


def caps(a, x, y, s, color=None, size=11.5, anchor='start', ls=1.15):
    a.text(x, y, s.upper(), 'L', size, color or S['soft'], anchor, ls)


def chip(a, x, y, s, lit=False, size=11.5):
    w = width(s, 'BM', size) + 20
    fill, fo = (S['acc'], .14) if lit else ('#ffffff', .045)
    stroke, so = (S['acc'], .55) if lit else ('#ffffff', .12)
    a.add(f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="23" rx="6" fill="{fill}" fill-opacity="{fo}" stroke="{stroke}" stroke-opacity="{so}"/>')
    a.text(x + 10, y + 15.5, s, 'BM', size, S['acctext'] if lit else S['soft'])
    return w


def chips(a, x, y, items, lit=False, maxx=None, gap=7):
    for s in items:
        w = width(s, 'BM', 11.5) + 20
        if maxx and x + w > maxx:
            break
        x += chip(a, x, y, s, lit) + gap


def keycap(a, x, y, glyph, code, lit=False, s=34):
    a.add(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="8" fill="#1f1f25" stroke="{S["acc"] if lit else "#ffffff"}" stroke-opacity="{.6 if lit else .14}"/>')
    a.add(f'<line x1="{x + 6}" y1="{y + s - 2.5}" x2="{x + s - 6}" y2="{y + s - 2.5}" stroke="#000" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>')
    a.text(x + s / 2, y + 19, glyph, 'T', 15, S['title'], 'middle')
    a.text(x + s / 2, y + 30, code, 'M', 9.5, S['mute'], 'middle')


def arrow(a, x1, x2, y, color):
    a.add(f'<path d="M{x1} {y}H{x2}M{x2 - 6} {y - 5}L{x2} {y}L{x2 - 6} {y + 5}" fill="none" stroke="{color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>')


def bar(a, x, y, w, text, fid='B', size=12.5):
    """The long pill on top of a comparison, like a prompt bar."""
    card(a, x, y, w, 36, 18)
    a.text(x + w / 2, y + 22.5, text, fid, fit(text, fid, size, w - 40), S['text'], 'middle')


# ── Copy ─────────────────────────────────────────────────────────────────────
T = {
    'en': dict(
        metrics=[('148 languages', 'endonyms + fallbacks'), ('250 countries', 'real language mixes'), ('1,515 diasporas', 'who lives where'),
                 ('25 IP mirrors', 'quorum + failover'), ('0 deps', '58 KB gzip, data inside')],
        rows=[('Asymmetric knowledge', 'Ukrainians read Russian, Russians rarely read Ukrainian · ru + uk → Українська'),
              ('Diasporas, not borders', '≈1M Ukrainians in Poland · Turks in Berlin · Brazilians in Lisbon'),
              ('Sees through VPNs', 'Datacenter exits · clocks set to match · relays · Starlink · Tor'),
              ('Keyboards that talk', 'Installed layouts + typed letters (ї ы ą ß) · never the text itself'),
              ('Asks, never guesses', 'Under 80% sure: two options, written in the likeliest language')],
        ba_bar='Live case · same visitor, same second: pl-PL browser · pl + uk keyboard · Warsaw clock · Orange Polska IP',
        ba_l='Without Sherlang · plain GeoIP', ba_r='With Sherlang · real output',
        ba_l_lines=['• IP AS5617 Orange Polska → Poland', '• Poland → Polski, end of story', '• Keyboard pl + uk: never looked at', '• Shows a Polish page, never asks'],
        ba_l_note=['Right for Poles. Wrong for 969,240 Ukrainians under', 'temporary protection in Poland (Eurostat, Dec 2025).'],
        ba_l_chips=['IP only', 'Blind to keyboards', 'Blind to diasporas', 'Never asks'],
        ba_r_title='Reads Ukrainian first, lives in Poland.',
        ba_r_lines=['• Keyboard pl + uk → Ukraine ×13 vs Poland', '• pl-PL first: the country’s language, discounted', '• Asks in Ukrainian: «Оберіть мову»'],
        ba_r_chips=['Diaspora-aware', 'Asks in Ukrainian', 'Remembers the choice'],
        vpn_bar='Three visitors · one New York clock · plain GeoIP says English to all three',
        vpn=[('Visitor 01 · datacenter', 'M247 · US · datacenter', 2, 'Русский', '86%', 'auto · from Russia 47%'),
             ('Visitor 02 · datacenter', 'M247 · US · datacenter', 3, 'Українська', '83%', 'auto · from Ukraine 90%'),
             ('Visitor 03 · home', 'Comcast · US · home', 3, 'Українська', '83%', 'auto · from Ukraine 93%')],
        k_ip='IP', k_clock='Clock', k_keys='Keys', geoip='Plain GeoIP: English',
        tiles=[('Ukrainian in Warsaw', 'Українська', '62%', 'ask', 'T'), ('Russian on a US VPN', 'Русский', '86%', 'auto', 'T'),
               ('Taipei', '繁體中文', '92%', 'auto', 'TC'), ('Tehran behind Hetzner NL', 'فارسی', '92%', 'auto', 'FA'),
               ('Starlink near the front', 'Українська', '89%', 'auto', 'T'), ('Brazilian in Lisbon', 'Português (BR)', '73%', 'ask', 'T'),
               ('Moscow behind Aeza', 'Русский', '92%', 'auto', 'T'), ('iCloud Private Relay', 'Deutsch', '99%', 'auto', 'T')],
        flow=[('01 · Clues', 'Seven witnesses', ['Browser languages, keyboards,', 'typed letters, clock, IP type,', 'apps and the referrer.']),
              ('02 · Who & where', '2,000 suspects', ['Home community × country now,', 'weighed with real diaspora', 'numbers.']),
              ('03 · What they read', 'Human rules', ['Asymmetric knowledge, factory', 'English, host-language discount,', 'sensitive pairs.']),
              ('04 · Your site', 'Your locales', ['Matched to what you ship. A missing language is', 'replaced from their own list, never a cousin.']),
              ('05 · Verdict', 'Switch or ask', ['80%+ sure: it switches. Otherwise two options in', 'the likeliest language, and the choice sticks.'])],
        as_l='Who reads whose language', as_up='most Ukrainians read Russian', as_down='almost no Russians read Ukrainian',
        as_r='So the keyboard decides', as_note='≈1M Ukrainians live in Poland',
        div={'cases': ('The cases', 'Real engine output · 17 travellers'), 'think': ('How it thinks', 'Clues → suspects → human rules → your site → verdict'),
             'ship': ('Ship it', 'npm · one script tag · React · the edge · your server')},
        every=[('React bindings', 'hook, provider, ready popup'), ('Next.js middleware', 'redirect before first paint'),
               ('Cloudflare Workers', 'decide at the edge'), ('Express and Node', 'server helpers'),
               ('7 CDN headers', 'Cloudflare, CloudFront, Fastly…'), ('TypeScript types', 'every field of the verdict'),
               ('One script tag', 'IIFE build, no bundler'), ('SSR-safe core', 'a pure function, no DOM'),
               ('Popup in 60+ languages', 'Shadow DOM, light and dark'), ('Remembers the choice', 'localStorage + cookie'),
               ('?lang= override', 'an explicit choice wins'), ('Calm with bots', 'no popup, no redirect'),
               ('Tor and RFP mode', 'asks with the full list'), ('Circuit breaker', 'failing mirrors sit out'),
               ('Session cache', 'one lookup per visit'), ('MIT, zero deps', '58 KB gzip with data')],
        lab_url='annenkovlabs.github.io/sherlang'),
    'ru': dict(
        metrics=[('148 языков', 'самоназвания + замены'), ('250 стран', 'реальные смеси языков'), ('1 515 диаспор', 'кто где живёт'),
                 ('25 IP-зеркал', 'кворум + подстраховка'), ('0 зависимостей', '58 КБ gzip с данными')],
        rows=[('Асимметрия знаний', 'Украинцы читают по-русски, россияне по-украински почти нет · ru + uk → Українська'),
              ('Диаспоры, а не границы', '≈1 млн украинцев в Польше · турки в Берлине · бразильцы в Лиссабоне'),
              ('Видит сквозь VPN', 'Датацентры · часы под выход VPN · релеи · Starlink · Tor'),
              ('Раскладки говорят', 'Установленные раскладки + набранные буквы (ї ы ą ß) · текст не читается'),
              ('Спрашивает, а не гадает', 'Меньше 80% уверенности: два варианта на самом вероятном языке')],
        ba_bar='Живой кейс · один посетитель: браузер pl-PL · раскладки pl + uk · часы Варшавы · IP Orange Polska',
        ba_l='Без Sherlang · обычный GeoIP', ba_r='С Sherlang · настоящий вывод',
        ba_l_lines=['• IP AS5617 Orange Polska → Польша', '• Польша → Polski, и всё', '• Раскладки pl + uk: не смотрит', '• Польская страница, без вопросов'],
        ba_l_note=['Верно для поляков. Мимо для 969 240 украинцев под', 'временной защитой в Польше (Eurostat, дек. 2025).'],
        ba_l_chips=['Только IP', 'Слеп к раскладкам', 'Слеп к диаспорам', 'Не спрашивает'],
        ba_r_title='Читает по-украински, живёт в Польше.',
        ba_r_lines=['• Раскладки pl + uk → Украина ×13 против Польши', '• pl-PL первым: язык страны, со скидкой', '• Спрашивает по-украински: «Оберіть мову»'],
        ba_r_chips=['Знает диаспоры', 'Спрашивает по-украински', 'Запоминает выбор'],
        vpn_bar='Три посетителя · одни нью-йоркские часы · GeoIP всем троим отвечает English',
        vpn=[('Посетитель 01 · датацентр', 'M247 · US · датацентр', 2, 'Русский', '86%', 'сам · из России 47%'),
             ('Посетитель 02 · датацентр', 'M247 · US · датацентр', 3, 'Українська', '83%', 'сам · из Украины 90%'),
             ('Посетитель 03 · дом', 'Comcast · US · дом', 3, 'Українська', '83%', 'сам · из Украины 93%')],
        k_ip='IP', k_clock='Часы', k_keys='Раскладки', geoip='Обычный GeoIP: English',
        tiles=[('Украинец в Варшаве', 'Українська', '62%', 'спросит', 'T'), ('Россиянин через US VPN', 'Русский', '86%', 'сам', 'T'),
               ('Тайбэй', '繁體中文', '92%', 'сам', 'TC'), ('Тегеран через Hetzner NL', 'فارسی', '92%', 'сам', 'FA'),
               ('Starlink у фронта', 'Українська', '89%', 'сам', 'T'), ('Бразилец в Лиссабоне', 'Português (BR)', '73%', 'спросит', 'T'),
               ('Москва за Aeza', 'Русский', '92%', 'сам', 'T'), ('iCloud Private Relay', 'Deutsch', '99%', 'сам', 'T')],
        flow=[('01 · Улики', 'Семь свидетелей', ['Языки браузера, раскладки,', 'набранные буквы, часы, тип IP,', 'приложения и реферер.']),
              ('02 · Кто и где', '2 000 подозреваемых', ['Родная община × страна сейчас,', 'с реальными цифрами', 'диаспор.']),
              ('03 · Что читает', 'Человеческие правила', ['Асимметрия знаний, заводской', 'английский, скидка на язык', 'страны, чувствительные пары.']),
              ('04 · Ваш сайт', 'Ваши локали', ['Сводится к вашим языкам. Замену родному', 'берёт из его же списка, а не «родственный».']),
              ('05 · Вердикт', 'Переключить или спросить', ['От 80% переключает сам. Иначе два варианта', 'на самом вероятном языке, выбор запоминается.'])],
        as_l='Кто чей язык читает', as_up='почти все украинцы читают по-русски', as_down='почти никто из россиян не читает по-украински',
        as_r='Поэтому решает раскладка', as_note='≈1 млн украинцев живут в Польше',
        div={'cases': ('Дела', 'Настоящий вывод движка · 17 путешественников'), 'think': ('Как он думает', 'Улики → подозреваемые → правила → ваш сайт → вердикт'),
             'ship': ('В прод', 'npm · один script-тег · React · edge · ваш сервер')},
        every=[('React-биндинги', 'хук, провайдер, попап'), ('Next.js middleware', 'редирект до первого кадра'),
               ('Cloudflare Workers', 'решение на edge'), ('Express и Node', 'серверные хелперы'),
               ('7 CDN-заголовков', 'Cloudflare, CloudFront, Fastly…'), ('Типы TypeScript', 'каждое поле вердикта'),
               ('Один script-тег', 'IIFE-сборка без бандлера'), ('Ядро без DOM', 'чистая функция, SSR'),
               ('Попап на 60+ языках', 'Shadow DOM, светлый и тёмный'), ('Запоминает выбор', 'localStorage + cookie'),
               ('?lang= в адресе', 'явный выбор главнее'), ('Спокоен с ботами', 'без попапа и редиректов'),
               ('Tor и RFP', 'спросит, дав весь список'), ('Circuit breaker', 'сломанные зеркала отдыхают'),
               ('Кеш на сессию', 'один запрос за визит'), ('MIT, 0 зависимостей', '58 КБ gzip с данными')],
        lab_url='annenkovlabs.github.io/sherlang'),
}


# ── Pictures ─────────────────────────────────────────────────────────────────
def wordmark(theme, L):
    tw = width('Sherlang', 'W', 60, -1.4)
    a = Art(124 + tw + 8, 112, theme, 'Sherlang', mat=False)
    k = a.k
    # the app icon: dark glass squircle, violet rim light, a magnifier over two scripts
    card(a, 0, 6, 96, 96, 27, glow=1.0)
    a.add(f'<circle cx="43" cy="49" r="17.5" fill="none" stroke="{S["title"]}" stroke-width="3.6"/>')
    a.add(f'<path d="M56 62L69 75" stroke="{S["title"]}" stroke-width="6.5" stroke-linecap="round"/>')
    a.add(f'<path d="M56 62L69 75" stroke="{S["acc"]}" stroke-width="2" stroke-linecap="round" opacity=".9"/>')
    a.text(43, 53.6, 'AЯ', 'W', 12.5, S['title'], 'middle', -0.2)
    a.text(122, 74, 'Sherlang', 'W', 60, k['free'], 'start', -1.4)
    a.add(f'<rect x="124" y="92" width="{tw - 4:.1f}" height="1.6" rx=".8" fill="url(#accline)"/>')
    a.add(f'<rect x="124" y="91" width="{tw - 4:.1f}" height="3.5" rx="1.7" fill="url(#accline)" opacity=".5" filter="url(#spark)"/>')
    return a


def hero(theme, L):
    c = T[L]
    a = Art(960, 394, theme, 'Sherlang at a glance')
    cw = (960 - 4 * 16) / 5
    for i, (v, sub) in enumerate(c['metrics']):
        x = i * (cw + 16)
        card(a, x, 0, cw, 78, 15, glow=.38)
        a.text(x + cw / 2, 36, v, 'T', fit(v, 'T', 20, cw - 24), S['title'], 'middle', -0.3)
        a.text(x + cw / 2, 56, sub, 'B', fit(sub, 'B', 11.5, cw - 22), S['mute'], 'middle')
    y0, rh = 96, 58
    card(a, 0, y0, 960, 298, 18, glow=1.0)
    for i, (lab, desc) in enumerate(c['rows']):
        y = y0 + 4 + i * rh
        if i:
            hair(a, 22, y, 938)
        mid = y + rh / 2 + 4
        dot(a, 28, mid - 4, lit=i < 3)
        caps(a, 44, mid, lab, S['title'], 11.5, 'start', 1.1)
        lw = width(lab.upper(), 'L', 11.5, 1.1)
        a.text(936, mid, desc, 'B', fit(desc, 'B', 12.5, 936 - 44 - max(lw, 200) - 28), S['soft'], 'end')
    return a


def before_after(theme, L):
    c = T[L]
    a = Art(960, 398, theme, 'Plain GeoIP versus Sherlang for a Ukrainian in Warsaw')
    bar(a, 30, 0, 900, c['ba_bar'])
    cw, y0, ch = 466, 56, 342
    # left: plain GeoIP, grey and flat
    card(a, 0, y0, cw, ch, 18)
    dot(a, 26, y0 + 27, lit=False)
    caps(a, 40, y0 + 31, c['ba_l'], S['mute'])
    hair(a, 22, y0 + 50, cw - 22)
    for i, s in enumerate(c['ba_l_lines']):
        a.text(26, y0 + 82 + i * 26, s, 'B', 13, S['soft'])
    for i, s in enumerate(c['ba_l_note']):
        a.text(26, y0 + 210 + i * 21, s, 'B', fit(s, 'B', 12.5, cw - 52), S['mute'])
    chips(a, 26, y0 + ch - 44, c['ba_l_chips'], False, cw - 22)
    # right: Sherlang, lit
    x1 = cw + 28
    card(a, x1, y0, cw, ch, 18, glow=1.0)
    dot(a, x1 + 26, y0 + 27)
    caps(a, x1 + 40, y0 + 31, c['ba_r'], S['title'])
    hair(a, x1 + 22, y0 + 50, x1 + cw - 22)
    a.text(x1 + 26, y0 + 82, c['ba_r_title'], 'BS', fit(c['ba_r_title'], 'BS', 15, cw - 52), S['title'])
    for i, (lab, p) in enumerate([('Українська', .62), ('Polski', .31), ('English', .07)]):
        y = y0 + 112 + i * 24
        a.text(x1 + 26, y + 4, lab, 'BS' if i == 0 else 'B', 12.5, S['title'] if i == 0 else S['soft'])
        bx, bw = x1 + 128, cw - 128 - 70
        a.add(f'<rect x="{bx}" y="{y - 1}" width="{bw}" height="3" rx="1.5" fill="#fff" fill-opacity=".08"/>')
        a.add(f'<rect x="{bx}" y="{y - 1}" width="{bw * p:.1f}" height="3" rx="1.5" fill="{S["acc"] if i == 0 else S["mute"]}"/>')
        a.text(x1 + cw - 26, y + 4, f'{round(p * 100)}%', 'M', 12, S['title'] if i == 0 else S['soft'], 'end')
    for i, s in enumerate(c['ba_r_lines']):
        a.text(x1 + 26, y0 + 210 + i * 24, s, 'B', fit(s, 'B', 13, cw - 52), S['text'])
    chips(a, x1 + 26, y0 + ch - 44, c['ba_r_chips'], True, x1 + cw - 22)
    return a


def vpn(theme, L):
    c = T[L]
    a = Art(960, 352, theme, 'Three VPN visitors and what Sherlang decides')
    bar(a, 30, 0, 900, c['vpn_bar'])
    cw, gap, y0, ch = (960 - 2 * 22) / 3, 22, 56, 296
    sets = [[('Q', 'en'), ('Ы', 'ru')], [('Q', 'en'), ('Ы', 'ru'), ('Ї', 'uk')], [('Q', 'en'), ('Ы', 'ru'), ('Ї', 'uk')]]
    for i, (lab, ip, _, lang, pct, sub) in enumerate(c['vpn']):
        x = i * (cw + gap)
        card(a, x, y0, cw, ch, 18, glow=(.35, 1.0, .6)[i])
        dot(a, x + 24, y0 + 26, lit=i > 0)
        caps(a, x + 38, y0 + 30, lab, S['title'] if i else S['soft'])
        hair(a, x + 20, y0 + 48, x + cw - 20)
        for j, (kk, v) in enumerate([(c['k_ip'], ip), (c['k_clock'], 'America/New_York')]):
            yy = y0 + 76 + j * 24
            caps(a, x + 24, yy, kk, S['mute'], 10, 'start', 1)
            a.text(x + 108, yy, v, 'M', fit(v, 'M', 12, cw - 132), S['text'])
        caps(a, x + 24, y0 + 140, c['k_keys'], S['mute'], 10, 'start', 1)
        for j, (g, code) in enumerate(sets[i]):
            keycap(a, x + 108 + j * 42, y0 + 118, g, code, lit=g != 'Q')
        hair(a, x + 20, y0 + 172, x + cw - 20)
        lw = width(lang, 'W', 26, -0.6)
        a.text(x + 24, y0 + 216, lang, 'W', 26, S['title'], 'start', -0.6)
        a.text(x + 24 + lw + 10, y0 + 216, pct, 'T', 18, S['acc'])
        a.text(x + 24, y0 + 240, sub, 'B', 12.5, S['soft'])
        gw = width(c['geoip'], 'B', 12)
        a.text(x + 24, y0 + 274, c['geoip'], 'B', 12, S['mute'])
        a.add(f'<line x1="{x + 22}" y1="{y0 + 270}" x2="{x + 26 + gw:.1f}" y2="{y0 + 270}" stroke="{S["acc"]}" stroke-opacity=".75" stroke-width="1.2"/>')
    return a


def cases(theme, L):
    c = T[L]
    a = Art(960, 300, theme, 'Eight case files and their verdicts')
    card(a, 0, 0, 960, 300, 18, glow=1.0)
    tw, th = 240, 150
    for i, (cap, lang, pct, mode, fid) in enumerate(c['tiles']):
        col, row = i % 4, i // 4
        x, y = col * tw, row * th
        if col:
            vhair(a, x, y + 22, y + th - 22)
        if row and col == 0:
            hair(a, 22, th, 938)
        ask = mode in ('ask', 'спросит')
        dot(a, x + 26, y + 32, lit=ask)
        a.text(x + 38, y + 36, cap, 'BM', fit(cap, 'BM', 11.5, tw - 60), S['soft'])
        size = 26 if fid == 'T' else 25
        a.text(x + 24, y + 84, lang, 'W' if fid == 'T' else fid, fit(lang, 'W' if fid == 'T' else fid, size, tw - 48), S['title'], 'start', -0.4 if fid == 'T' else 0)
        a.text(x + 24, y + 118, pct, 'T', 15, S['acc'] if ask else S['text'])
        chip(a, x + 24 + width(pct, 'T', 15) + 10, y + 102, mode.upper(), lit=ask, size=10.5)
    return a


def flow(theme, L):
    c = T[L]
    a = Art(960, 326, theme, 'How Sherlang thinks, in five steps')
    g = 44
    w1, w2, h = (960 - 2 * g) / 3, (960 - g) / 2, 150
    spots = [(0, 0, w1), (w1 + g, 0, w1), (2 * (w1 + g), 0, w1), (0, h + 26, w2), (w2 + g, h + 26, w2)]
    for i, ((lab, title, body), (x, y, w)) in enumerate(zip(c['flow'], spots)):
        card(a, x, y, w, h, 16, glow=1.0 if i == 0 else 0)
        caps(a, x + 22, y + 30, lab, S['acc'] if i == 0 else S['mute'], 10.5, 'start', 1.1)
        a.text(x + 22, y + 58, title, 'T', fit(title, 'T', 18.5, w - 44), S['title'], 'start', -0.3)
        hair(a, x + 22, y + 74, x + w - 22, .09)
        for j, line in enumerate(body):
            a.text(x + 22, y + 99 + j * 19, line, 'B', fit(line, 'B', 12.5, w - 44), S['soft'])
        if i in (0, 1, 3):
            arrow(a, x + w + 12, x + w + g - 12, y + h / 2, a.k['arrow'])
    return a


def asymmetry(theme, L):
    c = T[L]
    a = Art(960, 270, theme, 'Asymmetric language knowledge, and how the keyboard decides')
    w = 466
    card(a, 0, 0, w, 270, 18)
    caps(a, 26, 32, c['as_l'], S['soft'])
    hair(a, 22, 50, w - 22)

    def pill(cx, cy, s, lit):
        pw = width(s, 'T', 15) + 34
        a.add(f'<rect x="{cx - pw / 2:.1f}" y="{cy - 18}" width="{pw:.1f}" height="36" rx="18" fill="#202027" stroke="{S["acc"] if lit else "#fff"}" stroke-opacity="{.6 if lit else .14}"/>')
        a.text(cx, cy + 5.5, s, 'T', 15, S['title'], 'middle')
    pill(120, 158, 'Українська', True)
    pill(346, 158, 'Русский', False)
    a.add(f'<path d="M128 132C162 84 304 84 338 132" fill="none" stroke="{S["acc"]}" stroke-width="2.6" stroke-linecap="round"/>')
    a.add(f'<path d="M327 124L339 133L341 118" fill="none" stroke="{S["acc"]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')
    a.text(233, 88, c['as_up'], 'BM', fit(c['as_up'], 'BM', 12.5, 380), S['text'], 'middle')
    a.add(f'<path d="M338 184C304 226 162 226 128 184" fill="none" stroke="{S["mute"]}" stroke-width="1.3" stroke-dasharray="2 5" stroke-linecap="round"/>')
    a.text(233, 244, c['as_down'], 'B', fit(c['as_down'], 'B', 12.5, 400), S['mute'], 'middle')
    x0 = w + 28
    card(a, x0, 0, w, 270, 18, glow=1.0)
    dot(a, x0 + 26, 28)
    caps(a, x0 + 40, 32, c['as_r'], S['title'])
    hair(a, x0 + 22, 50, x0 + w - 22)
    rows = [([('Q', 'en'), ('Ы', 'ru')], 'Русский'), ([('Q', 'en'), ('Ы', 'ru'), ('Ї', 'uk')], 'Українська'),
            ([('Ą', 'pl'), ('Ї', 'uk'), ('Q', 'en')], 'Українська')]
    for i, (keys, verdict) in enumerate(rows):
        y = 68 + i * 54
        for j, (g, code) in enumerate(keys):
            keycap(a, x0 + 26 + j * 42, y, g, code, lit=g not in ('Q',))
        arrow(a, x0 + 166, x0 + 206, y + 17, S['mute'])
        a.text(x0 + 222, y + 23, verdict, 'T', 17, S['title'], 'start', -0.2)
    a.text(x0 + 222, 68 + 2 * 54 + 44, c['as_note'], 'B', 12, S['mute'])
    return a


def popup(theme, L):
    a = Art(360, 268, theme, 'The language popup, written in Ukrainian', mat=False)
    card(a, 0, 0, 360, 268, 18, glow=.8)
    a.text(24, 44, 'Оберіть мову', 'T', 21, S['title'], 'start', -0.3)
    a.text(24, 68, 'Виберіть ту, якою вам зручніше', 'B', 13, S['soft'])
    a.add(f'<rect x="24" y="88" width="312" height="44" rx="10" fill="{S["acc"]}" fill-opacity=".14" stroke="{S["acc"]}" stroke-opacity=".65"/>')
    a.text(42, 115, 'Українська', 'BS', 14.5, S['title'])
    a.text(318, 115, '↵', 'BM', 14, S['acctext'], 'end')
    a.add('<rect x="24" y="142" width="312" height="44" rx="10" fill="#ffffff" fill-opacity=".04" stroke="#ffffff" stroke-opacity=".12"/>')
    a.text(42, 169, 'Polski', 'B', 14.5, S['text'])
    a.add(f'<rect x="24" y="214" width="16" height="16" rx="4" fill="{S["acc"]}"/>')
    a.add('<path d="M28 222.3l2.8 2.8l5-5.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    a.text(50, 226.5, 'Запам’ятати мій вибір', 'B', 12.5, S['soft'])
    a.text(336, 226.5, 'Інші мови', 'B', 12.5, S['soft'], 'end', 0, ' text-decoration="underline"')
    return a


def divider(theme, L, key):
    lab, desc = T[L]['div'][key]
    a = Art(960, 30, theme, lab, mat=False)
    k = a.k
    a.add(f'<rect x="0" y="5" width="2.5" height="14" rx="1.2" fill="{k["free_acc"]}"/>')
    caps(a, 12, 16.5, lab, k['free'], 11, 'start', 1.6)
    a.text(960, 16.5, desc, 'B', fit(desc, 'B', 12, 560), k['free_soft'], 'end')
    a.add(f'<rect x="0" y="28" width="960" height="1" fill="{k["free_line"]}"/>')
    a.add(f'<rect x="0" y="28" width="150" height="1" fill="{k["free_acc"]}" opacity=".9"/>')
    return a


def everything(theme, L):
    c = T[L]
    a = Art(960, 296, theme, 'Everything else you expect')
    card(a, 0, 0, 960, 296, 18, glow=.55)
    cw, rh = 240, 68
    for i, (title, sub) in enumerate(c['every']):
        col, row = i % 4, i // 4
        x, y = col * cw, 12 + row * rh
        if col:
            vhair(a, x, y + 14, y + rh - 10)
        if row and col == 0:
            hair(a, 22, y + 2, 938, .05)
        a.add(f'<path d="M{x + 24} {y + 33}l3.4 3.4l6.6-7.2" fill="none" stroke="{S["acc"]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
        a.text(x + 44, y + 36, title, 'BS', fit(title, 'BS', 13, cw - 58), S['title'])
        a.text(x + 44, y + 54, sub, 'B', fit(sub, 'B', 11.5, cw - 58), S['mute'])
    return a


def lab_frame(theme, L):
    """The real lab screenshot inside a dark browser window."""
    from PIL import Image
    src = os.path.join(ROOT, 'scripts', 'art', 'lab-screenshot.jpg')
    im = Image.open(src).convert('RGB')
    w = 960
    h = round(im.height * w / im.width)
    buf = io.BytesIO()
    im.resize((w * 2 if im.width >= w * 2 else im.width, round(im.height * (w * 2 if im.width >= w * 2 else im.width) / im.width))).save(buf, 'JPEG', quality=84, optimize=True, progressive=True)
    data = base64.b64encode(buf.getvalue()).decode()
    c = T[L]
    a = Art(w, h + 40, theme, 'The Sherlang lab')
    card(a, 0, 0, w, h + 40, 16, glow=1.0)
    for j, col in enumerate(('#4a4a54', '#4a4a54', '#4a4a54')):
        a.add(f'<circle cx="{22 + j * 18}" cy="20" r="5.5" fill="{col}" opacity=".9"/>')
    a.add('<rect x="330" y="9" width="300" height="22" rx="11" fill="#ffffff" fill-opacity=".05" stroke="#ffffff" stroke-opacity=".08"/>')
    a.text(480, 24.5, c['lab_url'], 'BM', 11.5, S['soft'], 'middle')
    cid = a.id('clip')
    a.defs.append(f'<clipPath id="{cid}"><path d="M1 40H{w - 1}V{h + 40 - 16}a15 15 0 0 1 -15 15H16a15 15 0 0 1 -15 -15Z"/></clipPath>')
    a.add(f'<image href="data:image/jpeg;base64,{data}" x="1" y="40" width="{w - 2}" height="{h}" preserveAspectRatio="xMidYMin slice" clip-path="url(#{cid})"/>')
    a.add(f'<rect x=".5" y=".5" width="{w - 1}" height="{h + 39}" rx="15.5" fill="none" stroke="#fff" stroke-opacity=".08"/>')
    return a


PICTURES = {'wordmark': wordmark, 'hero': hero, 'before-after': before_after, 'vpn': vpn, 'cases': cases,
            'flow': flow, 'asymmetry': asymmetry, 'everything': everything}


def main():
    os.makedirs(OUT, exist_ok=True)
    keep = set()
    jobs = []
    for L in ('en', 'ru'):
        sfx = '' if L == 'en' else '.ru'
        for name, fn in PICTURES.items():
            jobs += [(f'{name}{sfx}-{t}.svg', fn, (t, L)) for t in ('light', 'dark')]
        for key in T[L]['div']:
            jobs += [(f'divider-{key}{sfx}-{t}.svg', divider, (t, L, key)) for t in ('light', 'dark')]
    jobs += [(f'popup-{t}.svg', popup, (t, 'en')) for t in ('light', 'dark')]
    jobs += [(f'lab-{t}.svg', lab_frame, (t, 'en')) for t in ('light', 'dark')]
    total = 0
    for name, fn, args in jobs:
        keep.add(name)
        path = os.path.join(OUT, name)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(fn(*args).svg())
        total += os.path.getsize(path)
    for stale in set(os.listdir(OUT)) - keep:
        os.remove(os.path.join(OUT, stale))
    print(f'{len(jobs)} SVGs, {total / 1024:.0f} KB')


if __name__ == '__main__':
    main()
