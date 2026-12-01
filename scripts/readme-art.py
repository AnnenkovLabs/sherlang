#!/usr/bin/env python3
"""
Obsidian crystal-glass README art generator for Sherlang.

Optical glass slabs with amethyst-violet left-rim fresnel refraction, liquid-chrome
typography, embedded Inter + JetBrains Mono WOFF2 subsets, and a 3D crystal-glass
Sherlang squircle icon — engineered for both GitHub Dark and GitHub Light at 840px.

Usage:
    uv run --with fonttools --with brotli --with pillow python3 scripts/readme-art.py
"""
import base64
import io
import os
from functools import lru_cache

from fontTools import subset as ftsubset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'readme')
ART_DIR = os.path.join(ROOT, 'scripts', 'art')


def _find_font(candidates):
    for p in candidates:
        if p and os.path.isfile(p):
            return p
    raise FileNotFoundError(f'Font not found. Checked: {candidates}')


FONT_DIR = os.environ.get('FONT_DIR', '')
INTER_PATH = _find_font([
    os.path.join(FONT_DIR, 'inter/Inter[opsz,wght].ttf') if FONT_DIR else '',
    '/home/oleksandr/DiraCode/src/vs/workbench/browser/dira/fonts/InterVariable.ttf',
    '/usr/share/fonts/TTF/InterVariable.ttf',
])
MONO_PATH = _find_font([
    os.path.join(FONT_DIR, 'jetbrainsmono/JetBrainsMono[wght].ttf') if FONT_DIR else '',
    '/usr/share/fonts/TTF/JetBrainsMonoNerdFontMono-Medium.ttf',
])

FACES = {
    'X': (INTER_PATH, {'wght': 800, 'opsz': 32}, 'sans-serif'),  # ExtraBold display / chrome numbers
    'B': (INTER_PATH, {'wght': 700, 'opsz': 24}, 'sans-serif'),  # Bold headings / key labels
    'S': (INTER_PATH, {'wght': 600, 'opsz': 14}, 'sans-serif'),  # SemiBold chips / highlights
    'R': (INTER_PATH, {'wght': 500, 'opsz': 14}, 'sans-serif'),  # Medium body copy
    'M': (MONO_PATH,  {'wght': 500}, 'monospace'),               # Monospace codes / URLs
}

# Sherlang electric amethyst-violet optical palette (matches the 3D icon & lab stamp ink)
V = dict(
    hi='#d8b4fe',      # bright lilac specular
    mid='#8b5cf6',     # electric amethyst violet
    deep='#3b158a',    # deep refracted plum-indigo
    txt='#c4b5fd',     # readable lavender accent text
    dot='#a855f7',     # glowing accent dot
    bar0='#7c3aed',    # telemetry bar start
    bar1='#c084fc',    # telemetry bar mid
    bar2='#ffffff',    # telemetry bar specular tip
    dim='#7d8699',     # muted cool slate text
    soft='#b8c0cf',    # body cool silver text
    bright='#f2f5fb',  # crisp white text
    hair='rgba(255,255,255,0.085)',
)


# ── Font metrics & WOFF2 subsetting ──────────────────────────────────────────
@lru_cache(None)
def _face_bytes(fid):
    path, axes, _ = FACES[fid]
    f = TTFont(path)
    if 'fvar' in f and axes:
        valid = {a.axisTag for a in f['fvar'].axes}
        use = {k: v for k, v in axes.items() if k in valid}
        if use:
            f = instancer.instantiateVariableFont(f, use)
    buf = io.BytesIO()
    f.save(buf)
    return buf.getvalue()


@lru_cache(None)
def _metrics(fid):
    f = TTFont(io.BytesIO(_face_bytes(fid)))
    return f.getBestCmap(), f['hmtx'].metrics, f['head'].unitsPerEm


def text_w(s, fid, size, ls=0.0):
    cmap, hmtx, upm = _metrics(fid)
    w = sum(hmtx[cmap[ord(c)]][0] if ord(c) in cmap else upm * 0.55 for c in s)
    return w * size / upm + ls * max(len(s) - 1, 0)


def fit_size(s, fid, size, max_w, ls=0.0, floor=0.76):
    cur = size
    while cur > size * floor and text_w(s, fid, cur, ls) > max_w:
        cur -= 0.25
    return round(cur, 2)


@lru_cache(None)
def _woff2(fid, chars):
    font = TTFont(io.BytesIO(_face_bytes(fid)))
    o = ftsubset.Options()
    o.flavor = 'woff2'
    o.layout_features = ['*']
    o.name_IDs = ['*']
    o.hinting = False
    o.desubroutinize = True
    sub = ftsubset.Subsetter(o)
    sub.populate(text=chars + ' ')
    sub.subset(font)
    out = io.BytesIO()
    font.flavor = 'woff2'
    font.save(out)
    return base64.b64encode(out.getvalue()).decode()


@lru_cache(None)
def _icon_b64():
    with open(os.path.join(ART_DIR, 'sherlang-icon.png'), 'rb') as f:
        return base64.b64encode(f.read()).decode()


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


# ── Obsidian Crystal-Glass Canvas ────────────────────────────────────────────
class CrystalSVG:
    def __init__(self, w, h, theme, label, prefix='g'):
        self.w = w
        self.h = h
        self.theme = theme
        self.label = label
        self.p = prefix
        self.body = []
        self.extra_defs = []
        self.used = {}
        self._n = 0

    def uid(self, tag):
        self._n += 1
        return f'{self.p}-{tag}-{self._n}'

    def add(self, s):
        self.body.append(s)

    def text(self, x, y, s, fid, size, fill, anchor='start', ls=0.0, extra=''):
        self.used.setdefault(fid, set()).update(s)
        a = f' text-anchor="{anchor}"' if anchor != 'start' else ''
        l = f' letter-spacing="{ls}"' if ls else ''
        self.add(
            f'<text x="{x:.1f}" y="{y:.1f}" font-family="\'{fid}\',{FACES[fid][2]}" '
            f'font-size="{size}" fill="{fill}"{a}{l}{extra}>{esc(s)}</text>'
        )

    def slab(self, x, y, w, h, rx=20, mode='strong'):
        """
        Render an authentic obsidian crystal-glass slab with multi-layer optical refraction:
          mode='strong'  -> obsidian body + left amethyst caustic + right bounce + 9px blurred fresnel + crisp rim
          mode='soft'    -> obsidian body + gentle left amethyst caustic + 6.5px blurred fresnel + soft rim
          mode='neutral' -> obsidian body + overhead dome + neutral glass fresnel
          mode='smoked'  -> smoked dark glass (for "without" / prompt pills)
        """
        p = self.p
        cid = self.uid('cp')
        self.extra_defs.append(f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}"/></clipPath>')
        fill_id = f'{p}-smoked' if mode == 'smoked' else f'{p}-body'
        layers = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="url(#{fill_id})"/>']
        if mode == 'strong':
            layers.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="url(#{p}-caustic-strong)"/>')
            layers.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="url(#{p}-bounce)"/>')
        elif mode == 'soft':
            layers.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="url(#{p}-caustic-soft)"/>')
        layers.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="url(#{p}-dome)"/>')

        fresnel_map = {
            'strong':  (f'{p}-fresnel-violet', 9.0, 0.84),
            'soft':    (f'{p}-fresnel-soft',   6.5, 0.80),
            'neutral': (f'{p}-fresnel-neutral', 6.5, 0.55),
            'smoked':  (f'{p}-fresnel-neutral', 6.5, 0.50),
        }
        fid, fsw, fop = fresnel_map[mode]
        layers.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="none" '
            f'stroke="url(#{fid})" stroke-width="{fsw}" filter="url(#{p}-blur-wall)" opacity="{fop}"/>'
        )
        layers.append(
            f'<rect x="{x + 0.8:.1f}" y="{y + 0.8:.1f}" width="{w - 1.6:.1f}" height="{h - 1.6:.1f}" '
            f'rx="{max(1, rx - 0.8):.1f}" fill="none" stroke="url(#{p}-topspec)" stroke-width="1.4" filter="url(#{p}-blur-tight)"/>'
        )
        rim_map = {
            'strong': f'{p}-rim-violet',
            'soft': f'{p}-rim-soft',
            'neutral': f'{p}-rim-neutral',
            'smoked': f'{p}-rim-neutral',
        }
        self.add(
            f'<g filter="url(#{p}-sh)">'
            f'<g clip-path="url(#{cid})">{"".join(layers)}</g>'
            f'<rect x="{x + 0.5:.1f}" y="{y + 0.5:.1f}" width="{w - 1:.1f}" height="{h - 1:.1f}" rx="{rx}" '
            f'fill="none" stroke="url(#{rim_map[mode]})" stroke-width="1.05"/>'
            f'</g>'
        )

    def hline(self, x1, y, x2):
        self.add(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{V["hair"]}" stroke-width="1"/>')

    def vline(self, x, y1, y2):
        self.add(f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{y2}" stroke="{V["hair"]}" stroke-width="1"/>')

    def dot(self, cx, cy, lit=True, r=3.4):
        if lit:
            self.add(f'<circle cx="{cx}" cy="{cy}" r="{r + 2.4:.1f}" fill="{V["mid"]}" opacity="0.35" filter="url(#{self.p}-blur-tight)"/>')
            self.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{V["dot"]}"/>')
        else:
            self.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#677082"/>')

    def pill(self, x, y, w, h, label, lit=False, size=10.4, rx=7):
        if lit:
            bg, bd, fg = 'rgba(139,92,246,0.16)', 'rgba(196,181,253,0.38)', V['bright']
        else:
            bg, bd, fg = 'rgba(255,255,255,0.045)', 'rgba(255,255,255,0.12)', V['soft']
        self.add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h}" rx="{rx}" fill="{bg}" stroke="{bd}" stroke-width="0.8"/>')
        fs = fit_size(label, 'S', size, w - 10)
        self.text(x + w / 2, y + h / 2 + fs * 0.36, label, 'S', fs, fg, 'middle')

    def pills_row(self, x, y, total_w, labels, lit=False, h=23, gap=6, size=10.2, justify=False):
        """Distribute pills cleanly across total_w with proportional exact measured widths — zero clipping!"""
        raw = [text_w(s, 'S', size) + 18 for s in labels]
        need = sum(raw) + gap * (len(labels) - 1)
        scale = min(1.0, total_w / need) if need > total_w else 1.0
        ws = [r * scale for r in raw]
        spare = total_w - (sum(ws) + gap * (len(labels) - 1))
        if spare > 0 and (justify or spare <= 36):
            ws = [w + spare / len(ws) for w in ws]
        cx = x
        for s, pw in zip(labels, ws):
            self.pill(cx, y, pw, h, s, lit=lit, size=size, rx=6.5)
            cx += pw + gap

    def keycap(self, x, y, glyph, code, lit=False, s=38):
        if lit:
            bg, bd, fg, sub = 'rgba(139,92,246,0.20)', 'rgba(196,181,253,0.65)', '#ffffff', V['txt']
        else:
            bg, bd, fg, sub = 'rgba(255,255,255,0.045)', 'rgba(255,255,255,0.14)', V['bright'], V['dim']
        self.add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{s}" height="{s}" rx="8.5" fill="{bg}" stroke="{bd}" stroke-width="{1.2 if lit else 0.85}"/>')
        self.add(f'<line x1="{x + 7:.1f}" y1="{y + s - 2.2:.1f}" x2="{x + s - 7:.1f}" y2="{y + s - 2.2:.1f}" stroke="#000" stroke-opacity="0.45" stroke-width="1.6" stroke-linecap="round"/>')
        self.text(x + s / 2, y + 19.5, glyph, 'B', 15, fg, 'middle')
        self.text(x + s / 2, y + 32, code, 'M', 9.2, sub, 'middle')

    def arrow(self, x1, x2, y, lit=False):
        col = V['dot'] if lit else 'rgba(168,178,198,0.58)'
        self.add(
            f'<path d="M{x1:.1f} {y:.1f} H{x2:.1f} M{x2 - 6:.1f} {y - 4.5:.1f} L{x2 + 0.5:.1f} {y:.1f} L{x2 - 6:.1f} {y + 4.5:.1f}" '
            f'fill="none" stroke="{col}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
        )

    def render(self, include_shader=True):
        p = self.p
        sh_op = '0.58' if self.theme == 'dark' else '0.24'
        fonts = ''.join(
            f"@font-face{{font-family:'{fid}';src:url(data:font/woff2;base64,{_woff2(fid, ''.join(sorted(chars)))}) format('woff2')}}"
            for fid, chars in sorted(self.used.items())
        )
        shader = ''
        if include_shader:
            shader = f'''
  <linearGradient id="{p}-body" x1="0.12" y1="0.92" x2="0.88" y2="0.06">
    <stop offset="0" stop-color="#050608"/><stop offset="0.54" stop-color="#0b0d13"/><stop offset="1" stop-color="#141822"/>
  </linearGradient>
  <linearGradient id="{p}-smoked" x1="0.1" y1="0.9" x2="0.9" y2="0.1">
    <stop offset="0" stop-color="#090a0e"/><stop offset="0.6" stop-color="#0f1117"/><stop offset="1" stop-color="#151821"/>
  </linearGradient>
  <radialGradient id="{p}-dome" cx="76%" cy="-12%" r="78%" fx="76%" fy="-12%">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.11"/><stop offset="0.42" stop-color="#d8e3fa" stop-opacity="0.032"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="{p}-caustic-strong" cx="-4%" cy="48%" r="42%">
    <stop offset="0" stop-color="{V['mid']}" stop-opacity="0.34"/><stop offset="0.42" stop-color="{V['deep']}" stop-opacity="0.13"/><stop offset="1" stop-color="{V['mid']}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="{p}-caustic-soft" cx="-4%" cy="50%" r="34%">
    <stop offset="0" stop-color="{V['mid']}" stop-opacity="0.18"/><stop offset="0.45" stop-color="{V['deep']}" stop-opacity="0.06"/><stop offset="1" stop-color="{V['mid']}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="{p}-bounce" cx="102%" cy="54%" r="18%">
    <stop offset="0" stop-color="{V['hi']}" stop-opacity="0.10"/><stop offset="1" stop-color="{V['mid']}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="{p}-fresnel-violet" x1="0" y1="0.45" x2="1" y2="0.55">
    <stop offset="0" stop-color="{V['hi']}" stop-opacity="0.95"/>
    <stop offset="0.06" stop-color="{V['mid']}" stop-opacity="0.74"/>
    <stop offset="0.18" stop-color="{V['deep']}" stop-opacity="0.18"/>
    <stop offset="0.52" stop-color="#ffffff" stop-opacity="0.14"/>
    <stop offset="0.88" stop-color="#d8e2f8" stop-opacity="0.09"/>
    <stop offset="1" stop-color="{V['hi']}" stop-opacity="0.24"/>
  </linearGradient>
  <linearGradient id="{p}-fresnel-soft" x1="0" y1="0.42" x2="1" y2="0.58">
    <stop offset="0" stop-color="{V['mid']}" stop-opacity="0.54"/>
    <stop offset="0.08" stop-color="{V['deep']}" stop-opacity="0.18"/>
    <stop offset="0.48" stop-color="#ffffff" stop-opacity="0.14"/>
    <stop offset="1" stop-color="#d8e2f8" stop-opacity="0.11"/>
  </linearGradient>
  <linearGradient id="{p}-fresnel-neutral" x1="0.05" y1="0.05" x2="0.95" y2="0.95">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
    <stop offset="0.45" stop-color="#b8c4dc" stop-opacity="0.08"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0.14"/>
  </linearGradient>
  <linearGradient id="{p}-rim-violet" x1="0" y1="0.42" x2="1" y2="0.58">
    <stop offset="0" stop-color="#e9d5ff" stop-opacity="0.95"/>
    <stop offset="0.06" stop-color="{V['mid']}" stop-opacity="0.90"/>
    <stop offset="0.24" stop-color="rgba(192,132,252,0.28)"/>
    <stop offset="0.58" stop-color="rgba(255,255,255,0.34)"/>
    <stop offset="0.86" stop-color="rgba(210,220,242,0.16)"/>
    <stop offset="1" stop-color="rgba(196,181,253,0.30)"/>
  </linearGradient>
  <linearGradient id="{p}-rim-soft" x1="0" y1="0.38" x2="1" y2="0.62">
    <stop offset="0" stop-color="rgba(168,85,247,0.65)"/>
    <stop offset="0.14" stop-color="rgba(255,255,255,0.26)"/>
    <stop offset="0.65" stop-color="rgba(255,255,255,0.22)"/>
    <stop offset="1" stop-color="rgba(210,220,242,0.14)"/>
  </linearGradient>
  <linearGradient id="{p}-rim-neutral" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="rgba(255,255,255,0.24)"/>
    <stop offset="0.5" stop-color="rgba(255,255,255,0.09)"/>
    <stop offset="1" stop-color="rgba(255,255,255,0.18)"/>
  </linearGradient>
  <linearGradient id="{p}-topspec" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.36"/>
    <stop offset="0.16" stop-color="#ffffff" stop-opacity="0.04"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="{p}-chrome" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset="0.58" stop-color="#dfe5f1"/><stop offset="1" stop-color="#959fb4"/>
  </linearGradient>
  <linearGradient id="{p}-bar" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="{V['bar0']}"/><stop offset="0.58" stop-color="{V['bar1']}"/><stop offset="1" stop-color="{V['bar2']}"/>
  </linearGradient>
  <filter id="{p}-sh" x="-10%" y="-18%" width="120%" height="148%">
    <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="{sh_op}"/>
  </filter>
  <filter id="{p}-blur-wall" x="-8%" y="-8%" width="116%" height="116%">
    <feGaussianBlur stdDeviation="2.6"/>
  </filter>
  <filter id="{p}-blur-tight" x="-10%" y="-10%" width="120%" height="120%">
    <feGaussianBlur stdDeviation="0.9"/>
  </filter>'''
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}" '
            f'role="img" aria-label="{esc(self.label)}">'
            f'<style>{fonts}</style>'
            f'<defs>{shader}{"".join(self.extra_defs)}</defs>'
            f'{"".join(self.body)}'
            f'</svg>'
        )


# ── Copy (Native EN & Native RU — zero English-in-Russian mush!) ─────────────
COPY = {
    'en': dict(
        tagline='Every visitor gets the language they actually read — even abroad, even behind a VPN.',
        kpis=[
            ('148 languages', 'Endonyms · smart fallbacks'),
            ('1,515 diasporas', '250 countries · who lives where'),
            ('25 IP mirrors', 'Parallel quorum · auto-failover'),
            ('58 KB · 0 deps', 'Gzipped with all world data'),
        ],
        glance_rows=[
            ('ASYMMETRIC LITERACY', 'Ukrainians read Russian, Russians rarely read Ukrainian · ru + uk → Українська'),
            ('DIASPORAS, NOT BORDERS', '~1M Ukrainians in Poland · Turks in Berlin · Brazilians in Lisbon'),
            ('SEES THROUGH VPNS', 'Datacenter exits, synced clocks, iCloud Relay, Starlink & Tor read honestly'),
            ('KEYBOARDS THAT TALK', 'Installed layouts + typed script letters (ї ы ą ß) — never the text itself'),
            ('ASKS, NEVER GUESSES', 'Under 80% sure: clean 2-option card written in their likeliest language'),
        ],
        ba_pill='Live case (same visitor, same second): pl-PL browser · PL + UK keys · Warsaw clock · Orange Polska IP',
        ba_l_head='WITHOUT SHERLANG · PLAIN GEOIP',
        ba_l_lines=[
            ('Verdict: Polski (100% forced redirect)', True),
            ('• Sees AS5617 Orange Polska → locks Poland', False),
            ('• Maps Poland → Polski and stops thinking', False),
            ('• Never checks PL + UK layouts or browser list', False),
            ('• Redirects silently — never asks the visitor', False),
            ('Right for Poles. Wrong for ~969,000 Ukrainians', False),
            ('living in Poland (Eurostat, Dec 2025).', False),
        ],
        ba_l_pills=['IP only', 'Blind to keys', 'No diasporas', 'Never asks'],
        ba_r_head='WITH SHERLANG · REAL ENGINE OUTPUT',
        ba_r_title='Українська  62%',
        ba_r_sub='Asks between Українська and Polski — written in Ukrainian.',
        ba_r_meta='Origin: Ukraine 86% · Now in: Poland 100%',
        ba_r_ask='Popup: «Оберіть мову» (Українська · Polski)',
        ba_r_pills=['Diaspora-aware', 'Reads keys', 'Asks in UK', 'Remembers'],
        vpn_pill='All three have a US IP and a US clock · Plain GeoIP forces English on every single one',
        vpn_cards=[
            dict(
                head='01 · US VPN · RU KEYS', tag='AUTO', mode='soft', lit=False,
                ip='M247 · US (VPN)', clock='New York (EST)',
                keys=[('Q', 'en', False), ('Ы', 'ru', True)],
                verdict='Русский', pct='86%', sub='Origin: Russia 47%',
                foot='Plain GeoIP: English', strike=True,
            ),
            dict(
                head='02 · SAME VPN · RU + UK', tag='AUTO', mode='strong', lit=True,
                ip='M247 · US (VPN)', clock='New York (EST)',
                keys=[('Q', 'en', False), ('Ы', 'ru', False), ('Ї', 'uk', True)],
                verdict='Українська', pct='83%', sub='Origin: Ukraine 90%',
                foot='Plain GeoIP: English', strike=True,
            ),
            dict(
                head='03 · HOME US · EN BROWSER', tag='ASKS', mode='soft', lit=False,
                ip='Comcast · US (Home)', clock='Chicago · en-US',
                keys=[('Q', 'en', False), ('Ы', 'ru', False), ('Ї', 'uk', True)],
                verdict='EN / UK', pct='49% · 45%', sub='Origin: Ukraine 86%',
                foot='Respects chosen EN browser', strike=False,
            ),
        ],
        k_ip='IP', k_clock='CLOCK', k_keys='KEYS',
        rules_l='WHAT BREAKS PLAIN GEOIP',
        rules_r='HOW SHERLANG READS THE PERSON',
        rules=[
            ('01', 'Asymmetric literacy', 'Most Ukrainians read Russian; almost no Russians read Ukrainian',
             'RU + UK keyboards flip the verdict to Українська;', 'RU alone stays Русский — same for BY, KZ, Baltics.'),
            ('02', 'Diasporas, not borders', '~1M Ukrainians in Poland, Turks in Berlin, Brazilians in Lisbon',
             'Separates origin from current country across 1,515', 'real diaspora routes; discounts the host language.'),
            ('03', 'Factory-default English', 'Millions outside US/UK keep devices on factory en-US',
             'Discounts default English on local devices and asks', 'in the home language instead of forcing English.'),
            ('04', 'VPNs, relays & Starlink', 'Datacenter exits, synced clocks, roaming SIMs, satellite hops',
             'Judges IP, ASN & clock together: sees past VPNs,', 'keeps iCloud Relay honest, tracks Starlink & roaming.'),
            ('05', 'Missing & sensitive locales', 'Your site lacks their language, or sensitive pairs exist',
             'Picks a stand-in from their own browser list — never', 'a forced cousin. Endonyms only, never country flags.'),
        ],
        imp_l='REAL BENCHMARK · 20 LAB CASES',
        imp_m='PLAIN GEOIP  /  WITH SHERLANG',
        imp_r='RESULT',
        imp_rows=[
            ('Expats & diaspora visitors', 'Warsaw, Lisbon, Vilnius, Berlin, Chicago', 0.06, 1.0, 'All 6 matched with exact diaspora logic', '6 / 6', '100% right'),
            ('VPN & datacenter visitors', 'US M247, Aeza NL, AWS US, Hetzner NL', 0.06, 1.0, 'Sees past exit IP via ASN, clock & keys', '5 / 5', '0 false flips'),
            ('Starlink & roaming SIMs', 'Polish gateway + Kyiv clock · UA SIM in PL', 0.14, 0.97, 'Separates real country from IP gateway', '94–99%', 'exact location'),
            ('Runtime speed & footprint', 'Zero dependencies · full 148-lang dataset', 0.72, 0.08, 'Pure JS core + data · ~12 ms per visit', '58 KB', '0 deps · gzip'),
        ],
        bi_core_top='CORE', bi_core_mid='analyze()', bi_core_sub='0 deps · 58 KB',
        bi_cards=[
            ('01 · FRAMEWORKS & EDGE', ['React', 'Next.js', 'Cloudflare', 'Express', 'One <script>', 'SSR-safe'], 'Browser, edge middleware & Node in one package'),
            ('02 · SIGNALS & NETWORK', ['25 IP mirrors', '7 CDN headers', 'Keyboards', 'Typed letters', 'Quorum', 'Circuit breaker'], 'Parallel failover + zero-third-party CDN mode'),
            ('03 · SMART CHOOSER UI', ['Shadow DOM', '67 languages', 'Light & Dark', '?lang= override', 'Remembers', 'No flags'], 'Drop-in card or bring your own UI from result.prompt'),
            ('04 · SAFE BY DEFAULT', ['Calm with bots', 'Tor & RFP', '0 dependencies', 'TypeScript', '38 tests', 'MIT license'], 'Never traps crawlers; zero fingerprinting tricks'),
        ],
        strips={
            'cases': ('THE CASES', 'Real engine output on 20 travellers plain GeoIP gets wrong'),
            'think': ('HOW IT THINKS', 'Five human rules that beat IP-to-language lookup tables'),
            'ship':  ('BUILT TO SHIP', 'Browser, React, Next.js, Cloudflare Workers, Express & one script tag'),
        },
    ),
    'ru': dict(
        tagline='Каждый гость видит язык, на котором реально читает — даже за границей и через VPN.',
        kpis=[
            ('148 языков', 'Самоназвания · умные замены'),
            ('1 515 диаспор', '250 стран · кто где живёт'),
            ('25 IP-зеркал', 'Параллельный кворум · резерв'),
            ('58 КБ · 0 пакетов', 'Gzip со всеми данными мира'),
        ],
        glance_rows=[
            ('АСИММЕТРИЯ ЯЗЫКОВ', 'Украинцы читают по-русски, россияне по-украински нет · ru + uk → Українська'),
            ('ДИАСПОРЫ, НЕ ГРАНИЦЫ', '≈1 млн украинцев в Польше · турки в Берлине · бразильцы в Лиссабоне'),
            ('ВИДИТ СКВОЗЬ VPN', 'Датацентры, подкрученные часы, iCloud Relay, Starlink и Tor без иллюзий'),
            ('РАСКЛАДКИ ГОВОРЯТ', 'Установленные раскладки + набранные буквы (ї ы ą ß) — текст не читается'),
            ('СПРАШИВАЕТ, НЕ ГАДАЕТ', 'Ниже 80%: аккуратная карточка на 2 языка на самом вероятном из них'),
        ],
        ba_pill='Живой кейс (один гость, одна секунда): браузер pl-PL · клавиши PL + UK · часы Варшавы · IP Orange Polska',
        ba_l_head='БЕЗ SHERLANG · ОБЫЧНЫЙ GEOIP',
        ba_l_lines=[
            ('Вердикт: Polski (100% молчаливый перевод)', True),
            ('• Видит AS5617 Orange Polska → это Польша', False),
            ('• Польша → Polski, и на этом всё', False),
            ('• Не смотрит ни на раскладки PL + UK, ни на браузер', False),
            ('• Принудительно открывает PL — не спрашивая', False),
            ('Верно для поляков. Мимо для ~969 000 украинцев,', False),
            ('живущих в Польше (Eurostat, дек. 2025).', False),
        ],
        ba_l_pills=['Только IP', 'Слеп к клавишам', 'Без диаспор', 'Не спрашивает'],
        ba_r_head='С SHERLANG · РЕАЛЬНЫЙ ВЫВОД ДВИЖКА',
        ba_r_title='Українська  62%',
        ba_r_sub='Спрашивает между Українська и Polski — на украинском.',
        ba_r_meta='Откуда: Украина 86% · Сейчас: Польша 100%',
        ba_r_ask='Карточка: «Оберіть мову» (Українська · Polski)',
        ba_r_pills=['Знает диаспоры', 'Читает клавиши', 'Спросит на укр.', 'Запомнит'],
        vpn_pill='У всех троих IP и часы в США · Обычный GeoIP всем троим молча отдаст English',
        vpn_cards=[
            dict(
                head='01 · VPN США · КЛАВИШИ RU', tag='АВТО', mode='soft', lit=False,
                ip='M247 · США (VPN)', clock='Нью-Йорк (США)',
                keys=[('Q', 'en', False), ('Ы', 'ru', True)],
                verdict='Русский', pct='86%', sub='Откуда: Россия 47%',
                foot='Обычный GeoIP: English', strike=True,
            ),
            dict(
                head='02 · ТОТ ЖЕ VPN · RU + UK', tag='АВТО', mode='strong', lit=True,
                ip='M247 · США (VPN)', clock='Нью-Йорк (США)',
                keys=[('Q', 'en', False), ('Ы', 'ru', False), ('Ї', 'uk', True)],
                verdict='Українська', pct='83%', sub='Откуда: Украина 90%',
                foot='Обычный GeoIP: English', strike=True,
            ),
            dict(
                head='03 · ДОМ В США · БРАУЗЕР EN', tag='СПРОСИТ', mode='soft', lit=False,
                ip='Comcast · США (дом)', clock='Чикаго · en-US',
                keys=[('Q', 'en', False), ('Ы', 'ru', False), ('Ї', 'uk', True)],
                verdict='EN / UK', pct='49% · 45%', sub='Откуда: Украина 86%',
                foot='Уважает выбор EN-браузера', strike=False,
            ),
        ],
        k_ip='IP', k_clock='ЧАСЫ', k_keys='КЛАВИШИ',
        rules_l='ЧТО ЛОМАЕТ ОБЫЧНЫЙ GEOIP',
        rules_r='КАК ЭТО ЧИТАЕТ SHERLANG',
        rules=[
            ('01', 'Асимметрия языков', 'Украинцы читают по-русски; россияне по-украински почти нет',
             'Раскладки RU + UK переворачивают вердикт в Українська,', 'одна RU оставляет Русский — так же для BY, KZ и Балтии.'),
            ('02', 'Диаспоры, а не границы', '≈1 млн украинцев в Польше, турки в Берлине, бразильцы в Лиссабоне',
             'Отделяет родину от текущей страны по 1 515 маршрутам', 'диаспор и делает скидку на язык страны проживания.'),
            ('03', 'Заводской английский', 'Миллионы людей вне США и Британии сидят на заводском en-US',
             'Снижает вес дефолтного английского и вежливо спрашивает', 'на местном языке, а не навязывает английскую страницу.'),
            ('04', 'VPN, релеи и Starlink', 'Датацентры, подкрученные часы, роуминг-SIM и спутники',
             'Оценивает IP, ASN и часы вместе: видит сквозь VPN,', 'доверяет iCloud Relay, различает Starlink и роуминг.'),
            ('05', 'Чувствительные и редкие пары', 'Нужного языка нет на сайте или языковая пара болезненна',
             'Берёт замену из списка самого гостя — никогда не', 'подсовывает «соседний» язык. Самоназвания, без флагов.'),
        ],
        imp_l='РЕАЛЬНАЯ ПРОВЕРКА · 20 ДЕЛ ЛАБОРАТОРИИ',
        imp_m='ОБЫЧНЫЙ GEOIP  /  С SHERLANG',
        imp_r='ИТОГ',
        imp_rows=[
            ('Экспаты и диаспоры', 'Варшава, Лиссабон, Вильнюс, Берлин, Чикаго', 0.06, 1.0, 'Все 6 кейсов решены с учётом диаспор', '6 / 6', '100% точно'),
            ('Посетители через VPN', 'US M247, Aeza NL, AWS US, Hetzner NL', 0.06, 1.0, 'Видит сквозь выходной IP по ASN, часам и клавишам', '5 / 5', '0 промахов'),
            ('Starlink и роуминг-SIM', 'Шлюз в Польше + часы Киева · SIM UA в Варшаве', 0.14, 0.97, 'Отделяет реальную страну от шлюза сети', '94–99%', 'точная страна'),
            ('Скорость и вес в проде', 'Ноль зависимостей · вся база на 148 языков', 0.72, 0.08, 'Чистый JS + данные · ~12 мс на визит', '58 КБ', '0 пакетов · gzip'),
        ],
        bi_core_top='ЯДРО', bi_core_mid='analyze()', bi_core_sub='0 пакетов · 58 КБ',
        bi_cards=[
            ('01 · СТЕК И СЕРВЕР', ['React', 'Next.js', 'Cloudflare', 'Express', 'Один <script>', 'SSR-чистый'], 'Браузер, пограничный сервер и Node из одного пакета'),
            ('02 · СИГНАЛЫ И СЕТЬ', ['25 IP-зеркал', '7 CDN-шапок', 'Раскладки', 'Набор букв', 'Кворум', 'Авто-отсев'], 'Параллельный опрос или заголовки вашего CDN без сторонних API'),
            ('03 · УМНАЯ КАРТОЧКА', ['Shadow DOM', '67 языков', 'Свет и тьма', '?lang= выше', 'Запоминает', 'Без флагов'], 'Готовое окно или свой дизайн из готовых полей вердикта'),
            ('04 · НАДЁЖНОСТЬ', ['Боты тихо', 'Tor и RFP', '0 пакетов', 'TypeScript', '38 тестов', 'MIT'], 'Не мешает поисковикам; без скрытого слежения'),
        ],
        strips={
            'cases': ('ЖИВЫЕ ДЕЛА', 'Настоящие ответы движка на 20 случаях, где обычный GeoIP ошибается'),
            'think': ('КАК ОН ДУМАЕТ', 'Пять человеческих правил вместо тупой таблицы «IP → язык»'),
            'ship':  ('ВСЁ ДЛЯ ПРОДА', 'Браузер, React, Next.js, Cloudflare Workers, Express и один тег script'),
        },
    ),
}


# ── Diagrams ─────────────────────────────────────────────────────────────────
def hero(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 138, theme, f'Sherlang — {c["tagline"]}', prefix='hr')
    dark = theme == 'dark'
    hr_mid = 'rgba(220,228,244,0.28)' if dark else 'rgba(22,26,38,0.22)'
    c0, c1, c2 = ('#ffffff', '#d9e0ec', '#8b95aa') if dark else ('#0d1018', '#252b39', '#50596d')
    tag_col = '#9ba3b4' if dark else '#464d5c'
    sh_op = '0.56' if dark else '0.24'

    a.extra_defs.append(f'''
  <linearGradient id="hrGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="{V['mid']}" stop-opacity="0"/>
    <stop offset="0.22" stop-color="{V['mid']}" stop-opacity="0.82"/>
    <stop offset="0.54" stop-color="{hr_mid}"/>
    <stop offset="1" stop-color="{hr_mid}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="titleChrome" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="{c0}"/><stop offset="0.58" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/>
  </linearGradient>
  <filter id="crystalShadow" x="-25%" y="-20%" width="150%" height="160%">
    <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="{sh_op}"/>
  </filter>''')

    # Center [72px icon + 16px gap + "Sherlang"] horizontally across 840px
    tw = text_w('Sherlang', 'X', 45, -1.4)
    total = 72 + 16 + tw
    ix = (840 - total) / 2
    a.add(
        f'<image href="data:image/png;base64,{_icon_b64()}" x="{ix:.1f}" y="8" width="72" height="72" '
        f'filter="url(#crystalShadow)" preserveAspectRatio="xMidYMid meet"/>'
    )
    a.text(ix + 88, 60, 'Sherlang', 'X', 45, 'url(#titleChrome)', 'start', -1.4)
    a.add('<rect x="170" y="95" width="500" height="1.2" rx="0.6" fill="url(#hrGrad)"/>')
    a.text(420, 122, c['tagline'], 'R', fit_size(c['tagline'], 'R', 14.2, 790), tag_col, 'middle')
    return a.render(include_shader=False)


def glance(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 352, theme, 'Sherlang at a glance', prefix='gl')
    modes = ['strong', 'soft', 'neutral', 'neutral']
    for i, (num, sub) in enumerate(c['kpis']):
        x = 12 + i * 208
        a.slab(x, 12, 192, 78, rx=19, mode=modes[i])
        ns = fit_size(num, 'X', 21.5, 168, -0.3)
        a.text(x + 96, 47, num, 'X', ns, 'url(#gl-chrome)', 'middle', -0.3 if ' ' not in num else 0.0)
        a.text(x + 96, 69, sub, 'R', fit_size(sub, 'R', 11.0, 170), V['dim'], 'middle')

    # Bottom 5-row summary crystal slab
    a.slab(12, 106, 816, 232, rx=20, mode='strong')
    for i, (lab, desc) in enumerate(c['glance_rows']):
        ry = 106 + i * 46.4
        if i:
            a.hline(34, round(ry), 806)
        cy = ry + 23.2
        a.dot(40, cy, lit=(i < 3), r=3.1)
        a.text(54, cy + 4, lab, 'X', 10.6, V['bright'] if i < 3 else V['soft'], 'start', 0.85)
        lw = text_w(lab, 'X', 10.6, 0.85)
        max_desc = 804 - (54 + max(lw, 195) + 18)
        a.text(804, cy + 4, desc, 'R', fit_size(desc, 'R', 11.7, max_desc), V['soft'], 'end')
    return a.render()


def before_after(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 402, theme, 'Plain GeoIP versus Sherlang on a Ukrainian visitor in Warsaw', prefix='ba')
    # Top prompt pill
    a.slab(18, 8, 804, 38, rx=19, mode='smoked')
    a.text(420, 31.5, c['ba_pill'], 'S', fit_size(c['ba_pill'], 'S', 11.8, 768), V['soft'], 'middle')

    # Left card: Plain GeoIP (smoked glass)
    a.slab(12, 62, 398, 316, rx=20, mode='smoked')
    a.dot(36, 87, lit=False, r=3.4)
    a.text(48, 91, c['ba_l_head'], 'X', 10.5, V['dim'], 'start', 0.75)
    a.hline(34, 107, 386)
    for i, (line, bold) in enumerate(c['ba_l_lines']):
        ly = 132 + i * 24 + (8 if i >= 5 else 0)
        fid = 'B' if bold else 'R'
        col = V['soft'] if bold else V['dim']
        a.text(36, ly, line, fid, fit_size(line, fid, 12.2, 350), col)
    a.pills_row(36, 336, 350, c['ba_l_pills'], lit=False, h=24, gap=6, size=10.1)

    # Right card: Sherlang (violet-lit obsidian crystal)
    a.slab(430, 62, 398, 316, rx=20, mode='strong')
    a.dot(456, 87, lit=True, r=3.4)
    a.text(468, 91, c['ba_r_head'], 'X', 10.5, 'url(#ba-chrome)', 'start', 0.75)
    a.hline(454, 107, 804)

    a.text(454, 141, c['ba_r_title'], 'X', 23, 'url(#ba-chrome)', 'start', -0.4)
    a.text(454, 162, c['ba_r_sub'], 'R', fit_size(c['ba_r_sub'], 'R', 11.8, 350), V['soft'])

    # Specular probability bars
    bars = [('Українська', 0.62, True), ('Polski', 0.31, False), ('English', 0.07, False)]
    for i, (lang, p, primary) in enumerate(bars):
        by = 191 + i * 27
        a.text(454, by + 4, lang, 'B' if primary else 'R', 12.2, V['bright'] if primary else V['dim'])
        bx, bw = 550, 212
        a.add(f'<rect x="{bx}" y="{by - 3}" width="{bw}" height="6.5" rx="3.25" fill="rgba(255,255,255,0.065)"/>')
        fill = 'url(#ba-bar)' if primary else ('rgba(148,158,178,0.42)' if i == 1 else 'rgba(148,158,178,0.22)')
        a.add(f'<rect x="{bx}" y="{by - 3}" width="{max(8, bw * p):.1f}" height="6.5" rx="3.25" fill="{fill}"/>')
        a.text(804, by + 4, f'{round(p * 100)}%', 'M', 11.8, V['bright'] if primary else V['dim'], 'end')

    a.text(454, 286, c['ba_r_meta'], 'S', fit_size(c['ba_r_meta'], 'S', 11.8, 350), V['txt'])
    a.text(454, 308, c['ba_r_ask'], 'R', fit_size(c['ba_r_ask'], 'R', 11.8, 350), V['bright'])
    a.pills_row(454, 336, 350, c['ba_r_pills'], lit=True, h=24, gap=6, size=10.1)
    return a.render()


def vpn(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 358, theme, 'Three visitors behind US IPs and clocks vs Sherlang verdicts', prefix='vp')
    a.slab(18, 8, 804, 38, rx=19, mode='smoked')
    a.text(420, 31.5, c['vpn_pill'], 'S', fit_size(c['vpn_pill'], 'S', 11.8, 768), V['soft'], 'middle')

    cw, gap, y0, ch = 264, 12, 62, 280
    val_off = 82 if L == 'ru' else 74
    for i, d in enumerate(c['vpn_cards']):
        x = 12 + i * (cw + gap)
        a.slab(x, y0, cw, ch, rx=19, mode=d['mode'])
        a.dot(x + 22, y0 + 24, lit=d['lit'], r=3.1)
        pw = max(44, round(text_w(d['tag'], 'S', 9.2) + 16))
        a.text(x + 33, y0 + 28, d['head'], 'X', fit_size(d['head'], 'X', 9.8, cw - 52 - pw, 0.5), 'url(#vp-chrome)' if d['lit'] else V['soft'], 'start', 0.5)
        a.pill(x + cw - 14 - pw, y0 + 13, pw, 21, d['tag'], lit=d['lit'], size=9.2, rx=6)
        a.hline(x + 18, y0 + 44, x + cw - 18)

        # Clue rows
        for j, (rk, rv) in enumerate([(c['k_ip'], d['ip']), (c['k_clock'], d['clock'])]):
            ry = y0 + 69 + j * 23
            a.text(x + 20, ry, rk, 'X', 9.5, V['dim'], 'start', 0.65)
            a.text(x + val_off, ry, rv, 'M', fit_size(rv, 'M', 11.2, cw - val_off - 16), V['bright'])

        # Keycaps
        ky = y0 + 109
        a.text(x + 20, ky + 23, c['k_keys'], 'X', 9.5, V['dim'], 'start', 0.5)
        for j, (g, code, klit) in enumerate(d['keys']):
            a.keycap(x + val_off + j * 45, ky, g, code, lit=klit, s=38)

        a.hline(x + 18, y0 + 164, x + cw - 18)

        # Verdict
        a.text(x + 20, y0 + 200, d['verdict'], 'X', 22, 'url(#vp-chrome)', 'start', -0.4)
        ps = 13.5 if len(d['pct']) > 4 else 16.5
        a.text(x + cw - 20, y0 + 199, d['pct'], 'X', ps, V['txt'], 'end')
        a.text(x + 20, y0 + 223, d['sub'], 'R', 11.6, V['soft'])

        # Footer strip
        a.add(f'<rect x="{x + 18}" y="{y0 + 238}" width="{cw - 36}" height="26" rx="7" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.08)" stroke-width="0.75"/>')
        fs = fit_size(d['foot'], 'S', 10.8, cw - 52)
        fx = x + cw / 2
        a.text(fx, y0 + 254.5, d['foot'], 'S', fs, V['dim'] if d['strike'] else V['soft'], 'middle')
        if d['strike']:
            fw = text_w(d['foot'], 'S', fs)
            a.add(f'<line x1="{fx - fw / 2 - 4:.1f}" y1="{y0 + 250.8}" x2="{fx + fw / 2 + 4:.1f}" y2="{y0 + 250.8}" stroke="{V["dot"]}" stroke-opacity="0.85" stroke-width="1.3"/>')
    return a.render()


def rules(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 384, theme, 'Five human rules Sherlang uses where GeoIP fails', prefix='rf')
    a.slab(12, 12, 816, 360, rx=20, mode='strong')
    a.dot(40, 34, lit=False, r=3.2)
    a.text(52, 38, c['rules_l'], 'X', 10.4, V['dim'], 'start', 0.85)
    a.dot(468, 34, lit=True, r=3.2)
    a.text(480, 38, c['rules_r'], 'X', 10.4, 'url(#rf-chrome)', 'start', 0.85)
    a.hline(34, 56, 806)

    for i, (num, title, why, r1, r2) in enumerate(c['rules']):
        ry = 56 + i * 62
        if i:
            a.hline(34, ry, 806)
        a.text(36, ry + 26, num, 'X', 11.2, V['txt'], 'start', 0.6)
        a.text(62, ry + 26, title, 'B', fit_size(title, 'B', 13.0, 348), 'url(#rf-chrome)')
        a.text(62, ry + 45, why, 'R', fit_size(why, 'R', 10.9, 348), V['dim'])
        a.arrow(418, 446, ry + 31, lit=(i == 0))
        a.text(466, ry + 25, r1, 'S', fit_size(r1, 'S', 12.1, 340), V['bright'])
        a.text(466, ry + 44, r2, 'R', fit_size(r2, 'R', 11.5, 340), V['soft'])
    return a.render()


def impact(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 336, theme, 'Real benchmark comparing plain GeoIP and Sherlang across 20 lab cases', prefix='im')
    a.slab(12, 12, 816, 312, rx=20, mode='strong')
    a.dot(40, 34, lit=True, r=3.2)
    a.text(52, 38, c['imp_l'], 'X', 10.4, 'url(#im-chrome)', 'start', 0.85)
    a.text(366, 38, c['imp_m'], 'X', 10.0, V['dim'], 'start', 0.8)
    a.text(748, 38, c['imp_r'], 'X', 10.0, V['dim'], 'middle', 0.8)
    a.hline(34, 56, 806)

    for i, (title, sub, b0, b1, caption, big, big_sub) in enumerate(c['imp_rows']):
        ry = 56 + i * 66
        if i:
            a.hline(34, ry, 806)
        a.text(36, ry + 25, title, 'B', fit_size(title, 'B', 13.0, 314), 'url(#im-chrome)')
        a.text(36, ry + 46, sub, 'R', fit_size(sub, 'R', 11.0, 314), V['dim'])

        # Dual telemetry tracks
        tx, tw = 366, 286
        a.add(f'<rect x="{tx}" y="{ry + 16}" width="{tw}" height="6" rx="3" fill="rgba(255,255,255,0.065)"/>')
        a.add(f'<rect x="{tx}" y="{ry + 16}" width="{max(10, tw * b0):.1f}" height="6" rx="3" fill="rgba(148,158,178,0.36)"/>')
        a.add(f'<rect x="{tx}" y="{ry + 30}" width="{tw}" height="7" rx="3.5" fill="rgba(255,255,255,0.065)"/>')
        a.add(f'<rect x="{tx}" y="{ry + 30}" width="{max(12, tw * b1):.1f}" height="7" rx="3.5" fill="url(#im-bar)"/>')
        a.text(tx, ry + 54, caption, 'S', fit_size(caption, 'S', 11.1, 294), V['bright'])

        a.vline(680, ry + 14, ry + 52)
        a.text(748, ry + 34, big, 'X', 21.5, 'url(#im-chrome)', 'middle', -0.4)
        a.text(748, ry + 52, big_sub, 'B', 10.8, V['txt'], 'middle')
    return a.render()


def builtin(theme, L):
    c = COPY[L]
    a = CrystalSVG(840, 318, theme, 'Sherlang built-in architecture hub', prefix='bi')

    # Optical bus traces connecting the 4 cards to the central CORE hub
    a.add(f'''<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M324 81 H335 V136 H346" stroke="rgba(168,85,247,0.78)" stroke-width="1.6"/>
  <path d="M324 237 H335 V182 H346" stroke="rgba(210,220,242,0.28)" stroke-width="1.4"/>
  <path d="M516 81 H505 V136 H494" stroke="rgba(210,220,242,0.28)" stroke-width="1.4"/>
  <path d="M516 237 H505 V182 H494" stroke="rgba(210,220,242,0.28)" stroke-width="1.4"/>
</g>
<circle cx="324" cy="81" r="2.6" fill="{V['dot']}"/>
<circle cx="346" cy="136" r="2.6" fill="{V['dot']}"/>
<circle cx="324" cy="237" r="2.4" fill="rgba(168,178,198,0.58)"/>
<circle cx="346" cy="182" r="2.4" fill="rgba(168,178,198,0.58)"/>
<circle cx="516" cy="81" r="2.4" fill="rgba(168,178,198,0.58)"/>
<circle cx="494" cy="136" r="2.4" fill="rgba(168,178,198,0.58)"/>
<circle cx="516" cy="237" r="2.4" fill="rgba(168,178,198,0.58)"/>
<circle cx="494" cy="182" r="2.4" fill="rgba(168,178,198,0.58)"/>''')

    spots = [(12, 14, 'strong'), (516, 14, 'soft'), (12, 170, 'soft'), (516, 170, 'neutral')]
    for idx, ((x, y, mode), (head, pills, foot)) in enumerate(zip(spots, c['bi_cards'])):
        w, h = 312, 134
        a.slab(x, y, w, h, rx=18, mode=mode)
        a.text(x + 20, y + 27, head, 'X', 10.3, V['txt'] if idx == 0 else V['soft'], 'start', 0.8)
        a.hline(x + 20, y + 38, x + w - 20)
        # Two rows of 3 equal-ish pills justified cleanly across full 272px card width
        a.pills_row(x + 20, y + 48, 272, pills[:3], lit=(idx == 0), h=24, gap=6, size=10.3, justify=True)
        a.pills_row(x + 20, y + 79, 272, pills[3:], lit=False, h=24, gap=6, size=10.3, justify=True)
        a.text(x + 20, y + 120, foot, 'R', fit_size(foot, 'R', 10.5, 272), V['dim'])

    # Central glowing violet CORE hub
    a.slab(346, 106, 148, 106, rx=20, mode='strong')
    a.text(420, 136, c['bi_core_top'], 'X', 10.0, V['txt'], 'middle', 1.4)
    a.text(420, 166, c['bi_core_mid'], 'X', 22.0, 'url(#bi-chrome)', 'middle', -0.4)
    a.text(420, 191, c['bi_core_sub'], 'R', 11.0, V['soft'], 'middle')
    return a.render()


def strip(theme, L, key):
    lab, desc = COPY[L]['strips'][key]
    a = CrystalSVG(840, 40, theme, f'{lab} — {desc}', prefix=f'st{key[:2]}')
    dark = theme == 'dark'
    title_col = '#f3f5fa' if dark else '#121621'
    desc_col = '#7c8598' if dark else '#576071'
    mid_line = 'rgba(220,228,244,0.28)' if dark else 'rgba(22,26,38,0.20)'
    a.extra_defs.append(f'''
  <linearGradient id="stline" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="{V['dot']}" stop-opacity="0.90"/>
    <stop offset="0.18" stop-color="{mid_line}"/>
    <stop offset="1" stop-color="{mid_line}" stop-opacity="0"/>
  </linearGradient>''')
    a.add(f'<rect x="4" y="9" width="2.5" height="13" rx="1.25" fill="{V["dot"]}"/>')
    a.text(15, 19.8, lab, 'X', 11.8, title_col, 'start', 1.4)
    a.text(836, 19.8, desc, 'R', fit_size(desc, 'R', 12.1, 560), desc_col, 'end')
    a.add('<rect x="4" y="31" width="832" height="1" rx="0.5" fill="url(#stline)"/>')
    return a.render(include_shader=False)


def popup(theme, _L):
    """Floating live Shadow-DOM chooser card matching src/ui/prompt.js."""
    w, h = 368, 286
    a = CrystalSVG(w, h, theme, 'Sherlang chooser popup in Ukrainian: Оберіть мову, Українська, Polski', prefix='pp')
    a.slab(14, 12, 340, 256, rx=20, mode='strong')
    a.text(38, 54, 'Оберіть мову', 'X', 20.5, 'url(#pp-chrome)', 'start', -0.4)
    a.text(38, 76, 'Виберіть ту, якою вам зручніше', 'R', 12.6, V['soft'])

    # Primary electric-violet button
    a.extra_defs.append(f'''
  <linearGradient id="pp-btn" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#5b2bd6"/>
  </linearGradient>''')
    a.add('<rect x="38" y="94" width="292" height="44" rx="11" fill="url(#pp-btn)" stroke="rgba(216,180,254,0.45)" stroke-width="1"/>')
    a.text(56, 121, 'Українська', 'B', 14.8, '#ffffff')
    a.text(312, 121, '↵', 'S', 14, '#e9d5ff', 'end')

    # Secondary button
    a.add('<rect x="38" y="148" width="292" height="44" rx="11" fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>')
    a.text(56, 175, 'Polski', 'S', 14.8, V['bright'])

    # Footer
    a.add(f'<rect x="38" y="216" width="16" height="16" rx="4.5" fill="{V["bar0"]}"/>')
    a.add('<path d="M41.8 224.2l2.8 2.8l5.2-5.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
    a.text(62, 228.5, 'Запам’ятати мій вибір', 'R', 12.2, V['soft'])
    a.text(330, 228.5, 'Інші мови', 'S', 12.2, V['txt'], 'end', 0, ' text-decoration="underline"')
    return a.render()


def lab_frame(theme, _L):
    """Real Sherlang lab screenshot framed inside an obsidian crystal-glass browser window."""
    from PIL import Image
    src = os.path.join(ART_DIR, 'lab-screenshot.jpg')
    im = Image.open(src).convert('RGB')
    w = 816
    img_h = round(im.height * w / im.width)
    target_w = min(im.width, w * 2)
    target_h = round(im.height * target_w / im.width)
    buf = io.BytesIO()
    im.resize((target_w, target_h), Image.Resampling.LANCZOS).save(buf, 'JPEG', quality=86, optimize=True, progressive=True)
    data = base64.b64encode(buf.getvalue()).decode()

    bar_h = 38
    card_h = img_h + bar_h
    a = CrystalSVG(840, card_h + 24, theme, 'Sherlang interactive lab: staged traveller evidence on the left, live verdict stamp on the right', prefix='lb')
    a.slab(12, 12, w, card_h, rx=18, mode='strong')
    for j in range(3):
        a.add(f'<circle cx="{32 + j * 16}" cy="31" r="4.8" fill="rgba(255,255,255,0.16)"/>')
    a.add('<rect x="280" y="20" width="280" height="22" rx="11" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.10)" stroke-width="0.8"/>')
    a.text(420, 35, 'annenkovlabs.github.io/sherlang', 'M', 11, V['soft'], 'middle')

    cid = a.uid('imgclip')
    a.extra_defs.append(
        f'<clipPath id="{cid}"><path d="M13 {12 + bar_h}H{12 + w - 1}V{12 + card_h - 17}a16 16 0 0 1 -16 16H29a16 16 0 0 1 -16 -16Z"/></clipPath>'
    )
    a.add(f'<image href="data:image/jpeg;base64,{data}" x="13" y="{12 + bar_h}" width="{w - 2}" height="{img_h}" preserveAspectRatio="xMidYMin slice" clip-path="url(#{cid})"/>')
    a.add(f'<rect x="12.5" y="12.5" width="{w - 1}" height="{card_h - 1}" rx="18" fill="none" stroke="url(#lb-rim-violet)" stroke-width="1.05"/>')
    return a.render()


LOCALIZED = {
    'hero': hero,
    'glance': glance,
    'before-after': before_after,
    'vpn': vpn,
    'rules': rules,
    'impact': impact,
    'builtin': builtin,
}


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = []
    for L in ('en', 'ru'):
        for name, fn in LOCALIZED.items():
            for theme in ('dark', 'light'):
                jobs.append((f'{name}-{L}-{theme}.svg', fn, (theme, L)))
        for key in COPY[L]['strips']:
            for theme in ('dark', 'light'):
                jobs.append((f'strip-{key}-{L}-{theme}.svg', strip, (theme, L, key)))
    for theme in ('dark', 'light'):
        jobs.append((f'popup-{theme}.svg', popup, (theme, 'en')))
        jobs.append((f'lab-{theme}.svg', lab_frame, (theme, 'en')))

    keep = set()
    total = 0
    for filename, fn, args in jobs:
        keep.add(filename)
        path = os.path.join(OUT, filename)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(fn(*args))
        total += os.path.getsize(path)

    for stale in set(os.listdir(OUT)) - keep:
        os.remove(os.path.join(OUT, stale))

    print(f'Generated {len(jobs)} obsidian crystal-glass SVGs ({total / 1024:.0f} KB total)')


if __name__ == '__main__':
    main()
