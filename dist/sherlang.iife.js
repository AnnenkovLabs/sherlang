/*! sherlang v1.0.0 · MIT · https://github.com/AnnenkovLabs/sherlang */
(function (global) {
  'use strict';
  var __defs = {}, __cache = {};
  function __def(id, fn) { __defs[id] = fn; }
  function __req(id) {
    if (__cache[id]) return __cache[id];
    var __exports = (__cache[id] = {});
    __defs[id](__exports, __req);
    return __exports;
  }
  __def("src/core/bcp47.js", function (__exports, __req) {
const DEPRECATED = { iw: 'he', in: 'id', ji: 'yi', jw: 'jv', mo: 'ro', tl: 'fil', no: 'nb', prs: 'fa', zh_cn: 'zh-CN' };
const HANT_REGIONS = new Set(['TW', 'HK', 'MO']);
function parseTag(input) {
if (!input || typeof input !== 'string') return null;
let raw = input.trim().replace(/_/g, '-');
if (!raw || raw === '*') return null;
raw = raw.split(';')[0].split('.')[0].split('@')[0]; // "en_US.UTF-8@euro" from POSIX locales
const parts = raw.split('-').filter(Boolean);
if (!parts.length) return null;
let lang = parts[0].toLowerCase();
if (!/^[a-z]{2,3}$/.test(lang)) return null;
let script = null;
let region = null;
for (const p of parts.slice(1)) {
if (/^[A-Za-z]{4}$/.test(p) && !script) script = p[0].toUpperCase() + p.slice(1).toLowerCase();
else if (/^([A-Za-z]{2}|\d{3})$/.test(p) && !region) region = p.toUpperCase();
}
if (lang === 'sh') {
lang = 'sr';
script = script || 'Latn';
}
if (DEPRECATED[lang]) lang = DEPRECATED[lang];
if (lang === 'zh') {
if (!script) script = region && HANT_REGIONS.has(region) ? 'Hant' : 'Hans';
if (script !== 'Hant') script = 'Hans';
}
const key = lang === 'zh' ? `zh-${script}` : lang;
const tag = [lang, script, region].filter(Boolean).join('-');
return { lang, script, region, key, tag, input };
}
function langKey(input) {
const p = typeof input === 'string' ? parseTag(input) : input;
return p ? p.key : null;
}
function parseAcceptLanguage(header) {
if (!header || typeof header !== 'string') return [];
return header
.split(',')
.map((part, i) => {
const [tag, ...params] = part.trim().split(';');
let q = 1;
for (const p of params) {
const m = /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(p);
if (m) q = Number(m[1]);
}
return { tag: tag.trim(), q: Number.isFinite(q) ? q : 0, i };
})
.filter((x) => x.tag && x.tag !== '*' && x.q > 0)
.sort((a, b) => b.q - a.q || a.i - b.i)
.map((x) => x.tag)
.filter((t, i, arr) => arr.findIndex((o) => o.toLowerCase() === t.toLowerCase()) === i);
}
function collapseLanguages(tags) {
const out = [];
const byKey = new Map();
for (const t of tags || []) {
const p = parseTag(t);
if (!p) continue;
let entry = byKey.get(p.key);
if (!entry) {
entry = { key: p.key, lang: p.lang, script: p.script, tag: p.tag, regions: [], tags: [] };
byKey.set(p.key, entry);
out.push(entry);
}
entry.tags.push(p.tag);
if (p.region && !entry.regions.includes(p.region)) entry.regions.push(p.region);
if (p.region && entry.tag === p.lang) entry.tag = p.tag; // prefer the most specific spelling
}
return out;
}
Object.defineProperty(__exports, "parseTag", { enumerable: true, get: () => parseTag });
Object.defineProperty(__exports, "langKey", { enumerable: true, get: () => langKey });
Object.defineProperty(__exports, "parseAcceptLanguage", { enumerable: true, get: () => parseAcceptLanguage });
Object.defineProperty(__exports, "collapseLanguages", { enumerable: true, get: () => collapseLanguages });
  });
  __def("src/data/countries.js", function (__exports, __req) {
const RAW = `
# ── East Slavic & the post-Soviet space
UA 30 .55 .15 uk:52/70 ru:30/50 en:16/85 pl:.4/3 de:.1/2 hu:.3/.6 ro:.3/.6 crh:.02/.1 @uk:92 @ru:62
RU 130 .45 .35 ru:88/97 en:11/75 tt:.3/1.5 ba:.1/.5 ce:.1/.4 uk:.08/.4 cv:.03/.2 sah:.02/.1 os:.02/.1 kk:.03/.3 az:.05/.4 hy:.05/.4 uz:.1/.6 tg:.05/.3 ky:.03/.2 de:.05/3 @ru:99 @tt:2.5 @ba:.8 @uk:.5
BY 8 .5 .25 be:7/25 ru:80/95 en:12/75 pl:.4/3 uk:.2/2 lt:.02/.3 @ru:97 @be:32 @uk:3
MD 2.5 .45 .1 ro:55/80 ru:35/65 en:9/70 uk:.3/2 gag:.2/1 bg:.1/.8 @ro:55 @ru:75
KZ 18 .4 .15 kk:15/40 ru:72/92 en:12/70 tr:.3/2 uz:.2/1 de:.1/1 @ru:97 @kk:38
UZ 29 .35 .2 uz:45/70 ru:42/70 en:12/60 tg:.5/2 tr:.5/3 kk:.2/1 @ru:85 @uz:20
KG 5 .35 .12 ky:18/45 ru:70/90 en:11/60 uz:1/5 @ru:96 @ky:22
TJ 4 .3 .2 tg:35/60 ru:50/75 en:14/50 fa:1/5 uz:1/5 @ru:85 @tg:30
TM 2 .3 .6 tk:30/60 ru:55/80 en:14/45 tr:1/5 @ru:90 @tk:25
AZ 9 .4 .15 az:50/80 ru:28/55 en:18/65 tr:4/20 @az:80 @ru:55
AM 2.7 .5 .12 hy:35/70 ru:42/70 en:22/70 @hy:85 @ru:60
GE 3.3 .55 .1 ka:50/80 en:34/80 ru:15/40 hy:.5/3 az:.5/3 @ka:95 @ru:35
# ── Baltics & Nordics
LT 2.6 .7 .1 lt:80/95 ru:7/30 en:12/80 pl:1/5 @lt:85 @ru:25
LV 1.8 .68 .1 lv:55/80 ru:30/55 en:15/80 @lv:40 @ru:50
EE 1.2 .75 .1 et:60/80 ru:22/40 en:18/85 fi:.5/8 @et:90 @ru:30
FI 5.3 .85 .1 fi:75/92 sv:5/25 en:20/90 ru:1/3 et:.3/1
SE 10 .88 .1 sv:75/97 en:24/95 fi:.5/3 ar:.4/1.5 fa:.2/.5 so:.1/.3 pl:.2/.6
NO 5.3 .88 .1 nb:70/90 nn:2/10 en:27/95 pl:.8/2 sv:.1/10 da:.1/8 lt:.2/.5
DK 5.8 .88 .1 da:75/97 en:24/95 de:.2/10 ar:.2/.8 pl:.2/.6
IS 0.4 .85 .08 is:75/95 en:24/95 pl:1/2 da:.1/10
FO 0.05 .8 .05 fo:70/90 da:20/60 en:10/70
GL 0.05 .5 .05 kl:40/70 da:50/80 en:10/50
AX 0.03 .8 .05 sv:95/99 fi:2/20 en:3/80
SJ 0.002 .9 .05 nb:90/95 ru:5/10 en:5/80
# ── Central Europe
PL 34 .72 .1 pl:90/98 en:9/80 de:.3/8 uk:.2/.6 ru:.2/2 @pl:96
CZ 9.5 .7 .08 cs:88/98 en:11/80 sk:.5/8 de:.3/8 vi:.3/.6 ru:.1/1 @cs:92
SK 4.8 .7 .08 sk:78/90 cs:5/30 en:12/75 hu:5/10 de:.3/5 @sk:88
HU 8.8 .7 .08 hu:88/98 en:12/75 de:.3/8 @hu:94
DE 78 .8 .12 de:88/98 en:9/75 tr:.8/3 ru:.1/.6 pl:.3/1.5 ar:.3/1 it:.1/2 fr:.1/5 es:.1/4 @de:96
AT 8.5 .82 .1 de:88/98 en:10/75 tr:.5/2 bs:.2/1 hr:.2/1 sr:.2/1 hu:.1/1 @de:96
CH 8.5 .8 .1 de:60/70 fr:22/40 it:6/18 en:11/80 rm:.1/.5 pt:.5/3 sq:.5/2 es:.2/4
LI 0.04 .8 .05 de:90/98 en:8/70
LU 0.65 .85 .08 lb:10/40 fr:35/70 de:20/60 pt:8/15 en:25/80
SI 1.9 .78 .08 sl:82/95 en:17/80 hr:.5/8 de:.3/8 it:.1/3 @sl:85
# ── Western Europe
GB 66 1 .15 en:97/99 pl:.8/1.5 cy:.2/1.5 gd:.02/.2 ur:.2/1 pa:.2/.8 bn:.1/.5 ro:.3/.8 fr:.1/8 es:.1/7 de:.1/5 lt:.1/.3 pt:.1/.5
IE 5 1 .12 en:97/99 ga:.5/5 pl:.8/2 pt:.2/1 lt:.1/.5 es:.1/5 fr:.1/5
IM 0.08 1 .1 en:99/99
JE 0.1 1 .1 en:97/99 pt:2/4 pl:.5/1
GG 0.06 1 .1 en:98/99 pt:1/2
FR 60 .6 .12 fr:92/99 en:7/65 ar:.5/2 es:.2/8 pt:.3/2 it:.1/4 de:.1/5 tr:.1/.5 @fr:95
BE 11 .78 .1 nl:50/62 fr:38/55 de:.5/3 en:10/80 ar:.3/1 tr:.2/.8
NL 17 .95 .1 nl:70/96 en:29/95 de:.2/10 tr:.3/1 ar:.2/1 pl:.3/1
MC 0.04 .7 .08 fr:85/95 en:10/60 it:5/20
AD 0.08 .6 .05 ca:50/80 es:30/60 fr:10/40 pt:5/15 en:5/50
# ── Southern Europe & Balkans
IT 51 .6 .12 it:92/99 en:7/65 ro:.3/1 sq:.2/.5 es:.1/5 fr:.1/6 de:.3/4 @it:95
SM 0.03 .6 .05 it:95/99 en:5/60
VA 0.001 .6 .05 it:90/99 en:10/80
MT 0.5 .9 .1 mt:38/70 en:60/95 it:1/30
ES 45 .62 .12 es:86/99 ca:6/18 eu:.6/3 gl:.6/4 en:6/65 fr:.1/6 ro:.3/1 ar:.3/1 @es:95
PT 9 .8 .1 pt:85/98 en:14/80 es:.3/10 fr:.2/8 @pt:93
GI 0.03 .95 .05 en:90/99 es:10/40
GR 8.6 .72 .1 el:85/97 en:15/80 @el:97
CY 1.1 .85 .1 el:62/80 en:28/80 ru:6/12 tr:1/5 @el:80
TR 74 .45 .3 tr:92/99 en:7/60 ku:.3/2 ar:.3/2 de:.1/3 ru:.1/2 @tr:96
BG 5.3 .65 .08 bg:86/97 en:13/75 ru:.5/8 tr:1/6 @bg:95
RO 17 .72 .08 ro:86/97 en:10/75 hu:4/7 fr:.3/5 it:.2/4 de:.1/3 @ro:70
RS 6 .68 .08 sr:88/97 en:11/75 hu:1/4 ru:.2/5 @sr:85
HR 3.5 .78 .08 hr:88/98 en:12/80 de:.3/8 it:.1/3 @hr:90
BA 3 .6 .08 bs:50/70 hr:15/35 sr:22/40 en:13/70 de:.3/8
ME 0.5 .6 .08 sr:55/80 cnr:5/15 bs:5/15 sq:3/6 en:15/70 ru:.5/5
MK 1.6 .6 .08 mk:70/85 sq:13/27 en:15/70 sr:.5/10 bg:.3/5 tr:.5/3 @mk:85
AL 2.3 .6 .08 sq:85/97 en:13/70 it:2/25 el:.3/5
XK 1.8 .6 .08 sq:82/95 sr:4/8 en:14/70 de:1/15 tr:.5/3
# ── North America
US 320 1 .15 en:94/99 es:5/12 zh-Hans:.3/.8 zh-Hant:.1/.3 vi:.2/.4 ko:.1/.3 fil:.1/.3 ru:.05/.15 ar:.1/.3 fr:.1/3 de:.1/2 pt:.1/.5 hi:.1/.5 ja:.05/1 uk:.05/.15 pl:.05/.3 ht:.05/.2
CA 39 1 .12 en:76/97 fr:22/40 zh-Hans:.5/1.5 zh-Hant:.3/.8 pa:.3/1 es:.2/5 ar:.2/1 fil:.1/.5 uk:.05/.3
MX 110 .45 .08 es:92/99 en:8/55
PM 0.005 .5 .05 fr:97/99 en:3/40
BM 0.06 1 .05 en:97/99 pt:3/8
# ── Central America & Caribbean
GT 12 .4 .06 es:92/98 en:8/45
BZ 0.35 .9 .05 en:75/95 es:25/60
SV 5 .45 .05 es:92/99 en:8/50
HN 7 .4 .05 es:92/99 en:8/45
NI 4 .4 .08 es:93/99 en:7/45
CR 4.5 .6 .05 es:88/99 en:12/70
PA 3.5 .55 .05 es:85/98 en:15/70
CU 8 .35 .3 es:95/99 en:5/40
DO 9 .5 .05 es:92/99 en:8/55
HT 5 .4 .05 fr:40/75 ht:30/60 en:25/50 es:3/20
PR 2.8 .7 .05 es:70/95 en:30/85
JM 2.3 1 .05 en:99/99
TT 1.2 1 .05 en:98/99 es:1/10
BS 0.38 1 .05 en:99/99
BB 0.25 1 .05 en:99/99
LC 0.15 1 .05 en:98/99 fr:1/5
GD 0.1 1 .05 en:99/99
VC 0.1 1 .05 en:99/99
AG 0.08 1 .05 en:99/99
DM 0.06 1 .05 en:98/99 fr:1/5
KN 0.05 1 .05 en:99/99
AW 0.1 .8 .05 pap:30/60 nl:30/70 es:20/50 en:20/80
CW 0.15 .8 .05 pap:35/65 nl:35/75 es:10/40 en:20/80
SX 0.04 .9 .05 en:70/90 nl:20/50 es:10/30
BQ 0.02 .8 .05 pap:30/60 nl:40/70 en:20/70 es:10/30
KY 0.06 1 .05 en:96/99 es:4/15
TC 0.04 1 .05 en:97/99 ht:2/5
VG 0.03 1 .05 en:98/99
VI 0.08 1 .05 en:95/99 es:5/15
AI 0.01 1 .05 en:99/99
MS 0.004 1 .05 en:99/99
GP 0.35 .4 .05 fr:97/99 en:3/40
MQ 0.3 .4 .05 fr:97/99 en:3/40
BL 0.01 .5 .05 fr:95/99 en:5/50
MF 0.03 .6 .05 fr:80/95 en:20/60
# ── South America
BR 180 .5 .1 pt:95/99 en:5/50 es:.2/12 @pt:96
AR 41 .65 .08 es:93/99 en:7/60 it:.1/3
CO 39 .45 .08 es:93/99 en:7/55
PE 26 .5 .06 es:92/99 en:8/50 qu:.1/2
VE 18 .45 .15 es:92/99 en:8/50
CL 18 .55 .06 es:92/99 en:8/55
EC 13 .45 .06 es:92/99 en:8/50
BO 9 .4 .05 es:93/99 en:6/45 qu:.2/2 ay:.1/1
PY 5.5 .45 .05 es:90/99 gn:1/10 en:6/45 pt:1/8
UY 3.2 .6 .05 es:92/99 en:8/60 pt:.3/5
GY 0.7 1 .05 en:99/99
SR 0.5 .6 .05 nl:70/90 en:25/60 jv:1/5
GF 0.25 .4 .05 fr:95/99 pt:2/10 en:3/30
FK 0.003 1 .05 en:99/99
# ── Middle East
IR 73 .45 .8 fa:88/98 en:11/60 az:.5/5 ku:.3/2 ar:.1/3 @fa:97
SA 36 .55 .3 ar:70/90 en:28/85 ur:.5/5 hi:.2/3 fil:.2/2 bn:.2/2 @ar:92
IQ 33 .35 .2 ar:80/95 ckb:6/18 en:13/60 tr:.3/3 @ar:92
AE 9.5 .9 .45 en:60/90 ar:28/55 hi:3/8 ur:2/6 ml:1/4 fil:1/5 ru:1/3 fa:.5/2 @ar:55
IL 8.5 .8 .1 he:65/90 en:20/85 ru:10/22 ar:5/15 fr:.3/4 am:.2/.5 @he:92 @ru:25
JO 9 .55 .15 ar:82/97 en:17/70 @ar:95
SY 8 .3 .3 ar:90/98 en:8/50 ku:1/5 fr:.3/5 @ar:97
YE 8 .3 .2 ar:92/98 en:8/50 @ar:97
LB 4.5 .7 .1 ar:50/80 fr:22/50 en:27/75 hy:.5/3 @ar:85
KW 4.3 .75 .2 ar:55/80 en:40/85 @ar:85
OM 4.5 .7 .25 ar:60/85 en:38/80 @ar:85
QA 2.8 .85 .35 en:55/88 ar:35/60 hi:2/5 ml:1/4 ne:1/3 fil:1/3 @ar:55
BH 1.6 .8 .2 ar:55/80 en:42/85 @ar:80
PS 3.5 .45 .15 ar:90/98 en:9/60 he:.3/10 @ar:97
# ── Africa
EG 82 .45 .2 ar:80/95 en:19/70 fr:.5/5 @ar:95
DZ 33 .3 .12 ar:50/80 fr:40/70 en:10/50 kab:.5/5 @ar:75 @fr:70
MA 33 .35 .1 ar:50/80 fr:40/70 en:10/50 zgh:.3/3 es:.5/8 @ar:75 @fr:70
TN 9 .35 .1 ar:50/80 fr:42/75 en:8/50 @ar:75 @fr:70
LY 6 .3 .1 ar:90/98 en:8/50 it:.3/5 @ar:95
SD 14 .35 .2 ar:88/97 en:12/50 @ar:95
EH 0.2 .2 .05 ar:80/95 es:15/40 fr:5/20
MR 2.5 .2 .05 ar:60/85 fr:38/70 en:2/15
NG 110 .85 .1 en:98/99 ha:.5/3 yo:.3/3 ig:.2/2 fr:.1/2
GH 18 .9 .05 en:98/99 ak:.5/3 ha:.1/1
KE 22 .85 .08 en:92/98 sw:7/40
TZ 20 .6 .08 sw:40/80 en:59/90
UG 14 .8 .15 en:95/98 sw:2/15 lg:1/5
ET 21 .55 .2 am:25/50 en:70/90 om:3/10 ti:1/5 so:1/3
ER 0.3 .4 .2 ti:50/80 ar:20/50 en:28/60
DJ 0.7 .3 .05 fr:77/95 ar:15/50 so:3/20 en:5/30
SO 3 .45 .08 so:50/80 ar:20/50 en:28/60
SS 1 .7 .05 en:90/98 ar:8/30
RW 4 .5 .05 rw:30/60 en:50/80 fr:15/40 sw:2/10
BI 2 .3 .05 rn:30/60 fr:60/85 en:8/30 sw:1/10
CD 25 .25 .05 fr:92/97 ln:2/10 sw:2/10 en:4/20
CG 3 .2 .05 fr:97/99 ln:1/5 en:2/15
CF 1 .2 .05 fr:90/97 sg:8/20 en:2/15
CM 10 .45 .08 fr:70/85 en:28/60
GA 1.5 .25 .05 fr:97/99 en:3/20
GQ 0.8 .2 .05 es:90/97 fr:8/30 en:2/15
TD 2 .15 .05 fr:60/85 ar:38/70 en:2/15
NE 3 .15 .05 fr:95/99 ha:3/15 en:2/15
ML 7 .15 .05 fr:95/99 bm:3/10 en:2/15
BF 5 .15 .05 fr:97/99 en:2/15
SN 11 .25 .05 fr:92/99 wo:3/15 en:4/25
GM 1.2 .9 .05 en:99/99 wo:1/10
GN 5 .15 .05 fr:97/99 ff:1/5 en:2/15
GW 0.6 .2 .05 pt:95/99 fr:3/20 en:2/15
SL 2.5 .9 .05 en:99/99
LR 2 .9 .05 en:99/99
CI 15 .2 .05 fr:97/99 en:2/20
BJ 5 .2 .05 fr:97/99 en:2/15
TG 4 .2 .05 fr:97/99 en:2/15
CV 0.4 .3 .05 pt:95/99 en:5/30 fr:1/10
ST 0.1 .2 .05 pt:97/99 en:3/20
AO 13 .25 .05 pt:97/99 en:3/20 fr:.5/5
MZ 8 .3 .05 pt:95/99 en:4/25
ZM 6 .85 .05 en:98/99
ZW 5 .85 .08 en:97/99 sn:2/10
MW 4 .75 .05 en:95/98 ny:4/15
MG 6 .25 .05 fr:50/80 mg:45/70 en:5/30
MU 1 .8 .05 en:50/85 fr:45/80 hi:1/5
SC 0.08 .8 .05 en:60/90 fr:38/70
KM 0.3 .2 .05 fr:70/90 ar:25/50 en:3/20
RE 0.7 .35 .05 fr:97/99 en:3/40
YT 0.2 .2 .05 fr:90/97 en:2/20
ZA 45 .9 .08 en:92/98 af:6/25 zu:.5/5 xh:.3/4 st:.1/2 tn:.1/2
NA 1.5 .85 .05 en:90/98 af:8/30 de:1/5
BW 2 .85 .05 en:90/98 tn:9/40
LS 1.2 .8 .05 en:85/97 st:14/50
SZ 0.6 .8 .05 en:90/98 ss:9/40
SH 0.005 1 .05 en:99/99
IO 0.002 1 .05 en:99/99
# ── South & Central Asia
IN 806 .92 .25 en:86/98 hi:8/30 bn:1.2/5 te:.6/3 mr:.7/3 ta:.8/3 gu:.4/2 kn:.3/2 ml:.4/2 pa:.2/1 or:.1/.5 ur:.1/.8 as:.05/.3 @hi:20
PK 115 .8 .2 ur:18/50 en:80/95 pa:.5/5 ps:.5/3 sd:.2/2 @ur:30
BD 77 .7 .15 bn:45/80 en:55/90 @bn:60
LK 12 .7 .1 si:40/70 en:50/85 ta:9/25
NP 15 .7 .1 ne:40/75 en:59/90 hi:1/15
AF 8 .4 .25 fa:50/75 ps:35/60 en:14/45 uz:.5/3 @fa:75 @ps:50
BT 0.7 .8 .05 dz:20/60 en:78/90 ne:2/10
MV 0.5 .8 .1 dv:40/70 en:58/90
MN 2.6 .45 .08 mn:80/95 en:15/60 ru:4/30 @mn:95 @ru:35
# ── East & Southeast Asia
CN 1090 .4 .25 zh-Hans:96/99 en:4/40 zh-Hant:.1/1 ug:.1/.3 bo:.02/.1
TW 22 .55 .1 zh-Hant:90/99 en:10/70 zh-Hans:.3/5 ja:.1/5
HK 7 .75 .15 zh-Hant:60/90 en:35/85 zh-Hans:5/20
MO 0.6 .55 .1 zh-Hant:75/95 zh-Hans:4/20 en:20/70 pt:1/5
JP 100 .4 .08 ja:95/99 en:5/45
KR 50 .55 .1 ko:96/99 en:4/50
KP 0.01 .1 .05 ko:99/99
VN 79 .5 .25 vi:90/99 en:10/55
TH 63 .4 .25 th:85/98 en:14/65 zh-Hans:.2/2 ja:.05/1
LA 4 .3 .1 lo:70/90 th:20/50 en:9/40 vi:.3/2 zh-Hans:.3/2
KH 12 .45 .1 km:78/95 en:20/60 zh-Hans:.5/3 vi:.3/2 th:.3/3
MM 23 .4 .5 my:75/95 en:24/70 zh-Hans:.5/2
MY 33 .75 .25 ms:38/75 en:50/85 zh-Hans:11/25 ta:1/6
SG 5.5 .95 .1 en:85/99 zh-Hans:12/40 ms:1/15 ta:1/6
BN 0.45 .8 .05 ms:60/85 en:38/85 zh-Hans:2/10
ID 220 .5 .4 id:80/97 en:19/60 jv:.3/3 su:.1/2 ms:.1/1
TL 0.5 .4 .05 tet:40/70 pt:30/60 id:20/60 en:10/40
PH 87 .85 .2 fil:11/45 en:88/98 ceb:.3/3
# ── Oceania
AU 25 1 .12 en:95/99 zh-Hans:1/2 zh-Hant:.5/1 ar:.2/.8 vi:.3/.8 hi:.1/.5 el:.1/.4 it:.1/.8 ko:.1/.4 es:.1/2
NZ 4.8 1 .1 en:96/99 mi:.3/3 zh-Hans:1/2 hi:.2/.6 sm:.2/.5
PG 3 .8 .05 en:90/98 tpi:9/40
FJ 0.7 .9 .05 en:95/99 fj:4/20 hi:1/5
SB 0.2 .8 .05 en:97/99
VU 0.15 .6 .05 bi:30/60 en:40/70 fr:28/50
NC 0.25 .3 .05 fr:97/99 en:3/30
PF 0.25 .3 .05 fr:97/99 en:3/30
WF 0.008 .3 .05 fr:97/99
WS 0.15 .8 .05 sm:40/70 en:60/90
AS 0.03 .9 .05 en:80/95 sm:20/50
TO 0.06 .8 .05 to:40/70 en:60/90
KI 0.04 .8 .05 en:90/98
FM 0.04 .9 .05 en:97/99
MH 0.03 .9 .05 en:80/95 mh:20/50
PW 0.015 .9 .05 en:97/99
NR 0.01 .9 .05 en:97/99
TV 0.01 .9 .05 en:97/99
GU 0.15 1 .05 en:95/99 ch:2/10 fil:2/5
MP 0.04 1 .05 en:90/98 fil:5/10 ch:3/10
CK 0.015 .9 .05 en:95/99
NU 0.001 .9 .05 en:95/99
TK 0.001 .9 .05 en:95/99
NF 0.002 1 .05 en:99/99
PN 0.0001 1 .05 en:99/99
CX 0.002 1 .05 en:95/99 ms:3/10 zh-Hans:2/5
CC 0.001 1 .05 en:90/99 ms:10/40
UM 0.001 1 .05 en:99/99
AQ 0.001 1 .05 en:90/99 ru:5/10
BV 0.0001 1 .05 nb:90/99
HM 0.0001 1 .05 en:99/99
TF 0.0001 .5 .05 fr:99/99
GS 0.0001 1 .05 en:99/99
`;
const COUNTRIES = {};
for (const raw of RAW.split('\n')) {
const line = raw.trim();
if (!line || line.startsWith('#')) continue;
const [cc, users, eng, vpn, ...tokens] = line.split(/\s+/);
if (COUNTRIES[cc]) continue; // first definition wins
const langs = {};
const layouts = {};
let identity = null;
for (const t of tokens) {
if (t.startsWith('@')) {
const [k, v] = t.slice(1).split(':');
layouts[k] = Number(v) / 100;
continue;
}
const [k, rest] = t.split(':');
const [first, listed] = rest.split('/').map(Number);
langs[k] = { first: first / 100, listed: Math.max(listed, first) / 100 };
if (!identity) identity = k;
}
COUNTRIES[cc] = {
code: cc,
users: Number(users),
eng: Number(eng),
vpn: Number(vpn),
langs,
layouts,
identity: identity || 'en',
anglophone: (langs.en?.first || 0) >= 0.6,
};
}
const COUNTRY_CODES = Object.keys(COUNTRIES);
Object.defineProperty(__exports, "COUNTRIES", { enumerable: true, get: () => COUNTRIES });
Object.defineProperty(__exports, "COUNTRY_CODES", { enumerable: true, get: () => COUNTRY_CODES });
  });
  __def("src/data/languages.js", function (__exports, __req) {
const RAW = `
en|English|English|Latn|0|
uk|Ukrainian|Українська|Cyrl|.0008|ru:.55,pl:.25,be:.25
ru|Russian|Русский|Cyrl|.006|be:.25,bg:.2,uk:.12
be|Belarusian|Беларуская|Cyrl|.0003|ru:.92,uk:.45,pl:.3
pl|Polish|Polski|Latn|.0015|cs:.3,sk:.35,uk:.2
cs|Czech|Čeština|Latn|.0012|sk:.85,pl:.3
sk|Slovak|Slovenčina|Latn|.0008|cs:.92,pl:.35
sl|Slovenian|Slovenščina|Latn|.0004|hr:.6,bs:.55,sr:.5
hr|Croatian|Hrvatski|Latn|.0006|bs:.95,sr:.85,cnr:.9,sl:.5
bs|Bosnian|Bosanski|Latn|.0003|hr:.95,sr:.92,cnr:.95
sr|Serbian|Српски|Cyrl|.0006|bs:.92,cnr:.95,hr:.85,mk:.45
cnr|Montenegrin|Crnogorski|Latn|.0001|sr:.95,bs:.95,hr:.9
mk|Macedonian|Македонски|Cyrl|.0002|bg:.7,sr:.55
bg|Bulgarian|Български|Cyrl|.0005|mk:.7,ru:.45
ro|Romanian|Română|Latn|.002|it:.3,es:.25,fr:.25
hu|Hungarian|Magyar|Latn|.0006|
sq|Albanian|Shqip|Latn|.0003|it:.25
el|Greek|Ελληνικά|Grek|.001|
tr|Turkish|Türkçe|Latn|.002|az:.65
az|Azerbaijani|Azərbaycan|Latn|.0003|tr:.75,ru:.45
lt|Lithuanian|Lietuvių|Latn|.0003|
lv|Latvian|Latviešu|Latn|.0003|
et|Estonian|Eesti|Latn|.0003|fi:.35
fi|Finnish|Suomi|Latn|.0008|sv:.4,et:.3
sv|Swedish|Svenska|Latn|.0015|nb:.75,da:.6,nn:.65
nb|Norwegian Bokmål|Norsk bokmål|Latn|.0008|nn:.95,da:.8,sv:.75
nn|Norwegian Nynorsk|Norsk nynorsk|Latn|.0001|nb:.95,da:.7,sv:.7
da|Danish|Dansk|Latn|.0008|nb:.8,nn:.7,sv:.6
is|Icelandic|Íslenska|Latn|.0002|da:.5,nb:.45
fo|Faroese|Føroyskt|Latn|.00005|da:.85,is:.5
de|German|Deutsch|Latn|.015|nl:.3
nl|Dutch|Nederlands|Latn|.002|de:.35,af:.55
af|Afrikaans|Afrikaans|Latn|.0002|nl:.6
lb|Luxembourgish|Lëtzebuergesch|Latn|.00005|de:.92,fr:.6
fr|French|Français|Latn|.02|
it|Italian|Italiano|Latn|.006|es:.4,fr:.3
es|Spanish|Español|Latn|.025|pt:.45,it:.4,ca:.5,gl:.6
ca|Catalan|Català|Latn|.0006|es:.95,fr:.4
eu|Basque|Euskara|Latn|.0002|es:.95,fr:.5
gl|Galician|Galego|Latn|.0002|es:.95,pt:.75
pt|Portuguese|Português|Latn|.006|es:.55,gl:.6
mt|Maltese|Malti|Latn|.00005|it:.6
ga|Irish|Gaeilge|Latn|.0003|
cy|Welsh|Cymraeg|Latn|.0002|
gd|Scottish Gaelic|Gàidhlig|Latn|.00005|
rm|Romansh|Rumantsch|Latn|.00001|de:.92,it:.7
eo|Esperanto|Esperanto|Latn|.0005|
la|Latin|Latina|Latn|.0003|it:.4
he|Hebrew|עברית|Hebr|.0005|
yi|Yiddish|ייִדיש|Hebr|.0001|he:.5,de:.4
ar|Arabic|العربية|Arab|.003|
fa|Persian|فارسی|Arab|.0008|tg:.4
ps|Pashto|پښتو|Arab|.0001|fa:.7,ur:.5
ur|Urdu|اردو|Arab|.0006|hi:.6
ku|Kurdish|Kurdî|Latn|.0002|tr:.6,ckb:.5
ckb|Central Kurdish|کوردی|Arab|.0001|ar:.5,fa:.45,ku:.5
sd|Sindhi|سنڌي|Arab|.00002|ur:.8
ug|Uyghur|ئۇيغۇرچە|Arab|.00002|zh-Hans:.5,tr:.3
hi|Hindi|हिन्दी|Deva|.0015|ur:.5,mr:.45,ne:.45
bn|Bengali|বাংলা|Beng|.0005|hi:.35
pa|Punjabi|ਪੰਜਾਬੀ|Guru|.0002|hi:.65,ur:.5
gu|Gujarati|ગુજરાતી|Gujr|.0002|hi:.7
mr|Marathi|मराठी|Deva|.0002|hi:.8
ta|Tamil|தமிழ்|Taml|.0003|
te|Telugu|తెలుగు|Telu|.0002|hi:.4
kn|Kannada|ಕನ್ನಡ|Knda|.0001|hi:.4
ml|Malayalam|മലയാളം|Mlym|.0002|
or|Odia|ଓଡ଼ିଆ|Orya|.00005|hi:.6
as|Assamese|অসমীয়া|Beng|.00005|bn:.7,hi:.5
ne|Nepali|नेपाली|Deva|.0002|hi:.75
si|Sinhala|සිංහල|Sinh|.0001|
dv|Dhivehi|ދިވެހި|Thaa|.00001|
dz|Dzongkha|རྫོང་ཁ|Tibt|.00001|
bo|Tibetan|བོད་སྐད་|Tibt|.00002|zh-Hans:.5
my|Burmese|မြန်မာ|Mymr|.0001|
th|Thai|ไทย|Thai|.0008|lo:.5
lo|Lao|ລາວ|Laoo|.00005|th:.75
km|Khmer|ខ្មែរ|Khmr|.0001|
vi|Vietnamese|Tiếng Việt|Latn|.0006|
id|Indonesian|Bahasa Indonesia|Latn|.001|ms:.85
ms|Malay|Bahasa Melayu|Latn|.0004|id:.85
fil|Filipino|Filipino|Latn|.0003|
ceb|Cebuano|Cebuano|Latn|.00005|fil:.8
jv|Javanese|Basa Jawa|Latn|.00005|id:.95
su|Sundanese|Basa Sunda|Latn|.00002|id:.95
tet|Tetum|Tetun|Latn|.00001|pt:.6,id:.6
zh-Hans|Chinese (Simplified)|简体中文|Hans|.004|zh-Hant:.6
zh-Hant|Chinese (Traditional)|繁體中文|Hant|.001|zh-Hans:.55
yue|Cantonese|粵語|Hant|.0001|zh-Hant:.9,zh-Hans:.5
ja|Japanese|日本語|Jpan|.006|
ko|Korean|한국어|Kore|.004|
mn|Mongolian|Монгол|Cyrl|.0001|ru:.45
kk|Kazakh|Қазақша|Cyrl|.0002|ru:.85,ky:.5,tr:.2
ky|Kyrgyz|Кыргызча|Cyrl|.0001|ru:.85,kk:.6
uz|Uzbek|Oʻzbekcha|Latn|.0002|ru:.65,tr:.3,kk:.3
tg|Tajik|Тоҷикӣ|Cyrl|.00005|ru:.75,fa:.5
tk|Turkmen|Türkmençe|Latn|.00005|ru:.65,tr:.5
tt|Tatar|Татарча|Cyrl|.0001|ru:.97
ba|Bashkir|Башҡортса|Cyrl|.00005|ru:.97,tt:.7
ce|Chechen|Нохчийн|Cyrl|.00003|ru:.95
cv|Chuvash|Чӑвашла|Cyrl|.00002|ru:.97
sah|Yakut|Саха тыла|Cyrl|.00001|ru:.97
os|Ossetian|Ирон|Cyrl|.00001|ru:.97
crh|Crimean Tatar|Qırımtatarca|Latn|.00002|uk:.75,tr:.5,ru:.6
gag|Gagauz|Gagauz dili|Latn|.00001|tr:.7,ru:.75,ro:.5
ka|Georgian|ქართული|Geor|.0002|
hy|Armenian|Հայերեն|Armn|.0002|ru:.5
sw|Swahili|Kiswahili|Latn|.0003|
am|Amharic|አማርኛ|Ethi|.0001|
ti|Tigrinya|ትግርኛ|Ethi|.00003|am:.5
om|Oromo|Oromoo|Latn|.00003|am:.5
so|Somali|Soomaali|Latn|.00005|ar:.4
ha|Hausa|Hausa|Latn|.00005|
yo|Yoruba|Yorùbá|Latn|.00005|
ig|Igbo|Igbo|Latn|.00003|
zu|Zulu|isiZulu|Latn|.00005|xh:.7
xh|Xhosa|isiXhosa|Latn|.00003|zu:.7
st|Sesotho|Sesotho|Latn|.00002|tn:.6
tn|Setswana|Setswana|Latn|.00002|st:.6
ss|Swati|SiSwati|Latn|.00001|zu:.8
sn|Shona|chiShona|Latn|.00002|
ny|Chichewa|Chichewa|Latn|.00002|
rw|Kinyarwanda|Ikinyarwanda|Latn|.00003|rn:.9,fr:.5
rn|Kirundi|Ikirundi|Latn|.00001|rw:.9,fr:.7
lg|Luganda|Luganda|Latn|.00002|
ln|Lingala|Lingála|Latn|.00002|fr:.9
wo|Wolof|Wolof|Latn|.00002|fr:.9
ff|Fula|Pulaar|Latn|.00002|fr:.8
bm|Bambara|Bamanankan|Latn|.00001|fr:.9
mg|Malagasy|Malagasy|Latn|.00003|fr:.8
ak|Akan|Akan|Latn|.00002|
sg|Sango|Sängö|Latn|.00001|fr:.9
kab|Kabyle|Taqbaylit|Latn|.00002|fr:.9,ar:.6
zgh|Tamazight|ⵜⴰⵎⴰⵣⵉⵖⵜ|Tfng|.00001|ar:.8,fr:.8
ht|Haitian Creole|Kreyòl ayisyen|Latn|.00005|fr:.75
qu|Quechua|Runasimi|Latn|.00003|es:.95
gn|Guarani|Avañeʼẽ|Latn|.00002|es:.95
ay|Aymara|Aymar aru|Latn|.00001|es:.95
mi|Māori|Te Reo Māori|Latn|.00005|
sm|Samoan|Gagana Samoa|Latn|.00002|
to|Tongan|Lea faka-Tonga|Latn|.00001|
fj|Fijian|Na Vosa Vakaviti|Latn|.00001|
tpi|Tok Pisin|Tok Pisin|Latn|.00001|
bi|Bislama|Bislama|Latn|.00001|fr:.4
kl|Greenlandic|Kalaallisut|Latn|.00001|da:.9
ch|Chamorro|Chamoru|Latn|.00001|
mh|Marshallese|Kajin M̧ajeļ|Latn|.00001|
pap|Papiamento|Papiamentu|Latn|.00002|nl:.7,es:.7
`;
const VARIANT_NAMES = {
'en-GB': ['English (UK)', 'English (UK)'],
'en-US': ['English (US)', 'English (US)'],
'pt-BR': ['Portuguese (Brazil)', 'Português (Brasil)'],
'pt-PT': ['Portuguese (Portugal)', 'Português (Portugal)'],
'es-ES': ['Spanish (Spain)', 'Español (España)'],
'es-419': ['Spanish (Latin America)', 'Español (Latinoamérica)'],
'es-MX': ['Spanish (Mexico)', 'Español (México)'],
'es-US': ['Spanish (US)', 'Español (EE. UU.)'],
'fr-CA': ['French (Canada)', 'Français (Canada)'],
'zh-HK': ['Chinese (Hong Kong)', '繁體中文（香港）'],
'zh-TW': ['Chinese (Taiwan)', '繁體中文（台灣）'],
'sr-Latn': ['Serbian (Latin)', 'Srpski'],
'sr-Cyrl': ['Serbian (Cyrillic)', 'Српски'],
'uz-Cyrl': ['Uzbek (Cyrillic)', 'Ўзбекча'],
'pa-Arab': ['Punjabi (Shahmukhi)', 'پنجابی'],
'de-CH': ['German (Switzerland)', 'Deutsch (Schweiz)'],
'de-AT': ['German (Austria)', 'Deutsch (Österreich)'],
'fa-AF': ['Dari', 'دری'],
};
const VARIANT_SIMILARITY = {
pt: 0.84, // Brazilians notice pt-PT immediately, the reverse is a bit softer
es: 0.93,
en: 0.97,
fr: 0.93,
de: 0.96,
ar: 0.97,
nl: 0.95,
zh: 0.95, // zh-TW vs zh-HK (same script)
sr: 0.9, // Latin vs Cyrillic Serbian: everyone reads both
};
const DEFAULT_REGION = {
en: 'US', ru: 'RU', uk: 'UA', be: 'BY', pl: 'PL', de: 'DE', fr: 'FR', es: 'ES', it: 'IT',
nl: 'NL', sv: 'SE', nb: 'NO', nn: 'NO', da: 'DK', fi: 'FI', cs: 'CZ', sk: 'SK', hu: 'HU', ro: 'RO',
bg: 'BG', el: 'GR', tr: 'TR', he: 'IL', fa: 'IR', hi: 'IN', id: 'ID', th: 'TH',
vi: 'VN', kk: 'KZ', uz: 'UZ', az: 'AZ', ka: 'GE', hy: 'AM', lt: 'LT', lv: 'LV', et: 'EE', sl: 'SI',
hr: 'HR', sr: 'RS', mk: 'MK', sq: 'AL', bs: 'BA', ca: 'ES', eu: 'ES', gl: 'ES', af: 'ZA', sw: 'KE',
am: 'ET', te: 'IN', mr: 'IN', gu: 'IN', kn: 'IN', ml: 'IN', ne: 'NP',
si: 'LK', km: 'KH', lo: 'LA', my: 'MM', mn: 'MN', ky: 'KG', tg: 'TJ', tk: 'TM', fil: 'PH', is: 'IS',
ga: 'IE', cy: 'GB', mt: 'MT', lb: 'LU', ja: 'JP', ko: 'KR',
};
const DEFAULT_REGION_STRENGTH = { es: 0.4, fr: 0.5, de: 0.5, nl: 0.5, sv: 0.5 };
const POPULAR_ALT_REGIONS = { en: ['GB'], es: ['419', 'MX', 'US'], pt: ['BR'] };
const RTL_SCRIPTS = new Set(['Arab', 'Hebr', 'Thaa', 'Syrc', 'Nkoo']);
const LANGUAGES = {};
for (const line of RAW.trim().split('\n')) {
const [code, name, endonym, script, outsider, fallbacks] = line.split('|');
const fb = {};
if (fallbacks) {
for (const pair of fallbacks.split(',')) {
const [k, v] = pair.split(':');
fb[k] = Number(v);
}
}
LANGUAGES[code] = {
code,
name,
endonym,
script,
rtl: RTL_SCRIPTS.has(script),
outsider: Number(outsider) || 0,
fallbacks: fb,
};
}
function languageInfo(key) {
return LANGUAGES[key] || null;
}
function endonym(tag, key) {
if (tag && VARIANT_NAMES[tag]) return VARIANT_NAMES[tag][1];
const info = LANGUAGES[key];
return info ? info.endonym : tag || key;
}
function englishName(tag, key) {
if (tag && VARIANT_NAMES[tag]) return VARIANT_NAMES[tag][0];
const info = LANGUAGES[key];
return info ? info.name : tag || key;
}
function isRtl(key) {
return Boolean(LANGUAGES[key] && LANGUAGES[key].rtl);
}
Object.defineProperty(__exports, "languageInfo", { enumerable: true, get: () => languageInfo });
Object.defineProperty(__exports, "endonym", { enumerable: true, get: () => endonym });
Object.defineProperty(__exports, "englishName", { enumerable: true, get: () => englishName });
Object.defineProperty(__exports, "isRtl", { enumerable: true, get: () => isRtl });
Object.defineProperty(__exports, "VARIANT_SIMILARITY", { enumerable: true, get: () => VARIANT_SIMILARITY });
Object.defineProperty(__exports, "DEFAULT_REGION", { enumerable: true, get: () => DEFAULT_REGION });
Object.defineProperty(__exports, "DEFAULT_REGION_STRENGTH", { enumerable: true, get: () => DEFAULT_REGION_STRENGTH });
Object.defineProperty(__exports, "POPULAR_ALT_REGIONS", { enumerable: true, get: () => POPULAR_ALT_REGIONS });
Object.defineProperty(__exports, "LANGUAGES", { enumerable: true, get: () => LANGUAGES });
  });
  __def("src/data/hints.js", function (__exports, __req) {
const APP_HINTS = [
{ id: 'yandex', label: 'Yandex Browser / Yandex app', re: /\b(YaBrowser|YaApp_|YaSearchBrowser|YandexSearch)\b/,
weights: { RU: 0.12, BY: 0.1, KZ: 0.1, UZ: 0.05, KG: 0.06, TJ: 0.04, TM: 0.04, AM: 0.03, AZ: 0.03, MD: 0.02, GE: 0.01, UA: 0.006 }, base: 0.0004 },
{ id: 'coccoc', label: 'Cốc Cốc browser', re: /coc_coc_browser/i, weights: { VN: 0.25 }, base: 0.0001 },
{ id: 'whale', label: 'Naver Whale', re: /\bWhale\/\d/, weights: { KR: 0.08 }, base: 0.0001 },
{ id: 'naver', label: 'Naver app', re: /NAVER\(inapp/, weights: { KR: 0.05 }, base: 0.0001 },
{ id: 'kakao', label: 'KakaoTalk in-app', re: /KAKAOTALK/, weights: { KR: 0.1 }, base: 0.0001 },
{ id: 'wechat', label: 'WeChat in-app', re: /MicroMessenger/, weights: { CN: 0.15, HK: 0.03, MO: 0.05, TW: 0.01, MY: 0.02, SG: 0.02 }, base: 0.0005 },
{ id: 'cnbrowser', label: 'Chinese browser (QQ / UC / Quark / 360 / Baidu)', re: /\b(QQBrowser|MQQBrowser|Quark|360SE|360EE|baiduboxapp|BIDUBrowser|SogouMobileBrowser|MetaSr)\b/,
weights: { CN: 0.12, HK: 0.02, TW: 0.01 }, base: 0.0005 },
{ id: 'ucbrowser', label: 'UC Browser', re: /\bUCBrowser\b/, weights: { IN: 0.03, ID: 0.05, PK: 0.02, BD: 0.03, CN: 0.02, VN: 0.01 }, base: 0.001 },
{ id: 'line', label: 'LINE in-app', re: /\bLine\/\d/, weights: { JP: 0.05, TH: 0.1, TW: 0.08, ID: 0.01 }, base: 0.0005 },
{ id: 'zalo', label: 'Zalo in-app', re: /\bZalo\b/i, weights: { VN: 0.08 }, base: 0.0001 },
{ id: 'vk', label: 'VK / OK / Mail.ru apps', re: /\b(VKAndroidApp|VKClient|com\.vkontakte|OKApp|MailRuSputnik)\b/i,
weights: { RU: 0.04, BY: 0.04, KZ: 0.03, KG: 0.02, UZ: 0.02, UA: 0.002 }, base: 0.0002 },
{ id: 'telegram', label: 'Telegram in-app browser', re: /Telegram-Android|TelegramBot|\bTelegram\b/,
weights: { UA: 0.05, RU: 0.05, BY: 0.05, KZ: 0.04, UZ: 0.08, KG: 0.04, TJ: 0.04, IR: 0.03, ID: 0.01, IN: 0.01, ET: 0.02 }, base: 0.004 },
];
const REFERRER_HINTS = [
{ id: 'ru-sphere', re: /(^|\.)(yandex\.[a-z.]+|ya\.ru|vk\.com|vk\.ru|ok\.ru|mail\.ru|dzen\.ru|rutube\.ru|avito\.ru|ozon\.ru|wildberries\.ru)$/,
weights: { RU: 0.15, BY: 0.12, KZ: 0.1, KG: 0.08, UZ: 0.06, TJ: 0.06, AM: 0.04, AZ: 0.03, MD: 0.03, UA: 0.01 }, base: 0.0006 },
{ id: 'cn-sphere', re: /(^|\.)(baidu\.com|weibo\.com|zhihu\.com|bilibili\.com|qq\.com|douyin\.com|xiaohongshu\.com|sogou\.com)$/,
weights: { CN: 0.2, HK: 0.03, TW: 0.02, MO: 0.05 }, base: 0.0005 },
{ id: 'kr-sphere', re: /(^|\.)(naver\.com|daum\.net|kakao\.com)$/, weights: { KR: 0.2 }, base: 0.0002 },
{ id: 'jp-sphere', re: /(^|\.)(yahoo\.co\.jp|5ch\.net|nicovideo\.jp)$/, weights: { JP: 0.15 }, base: 0.0002 },
{ id: 'cz-sphere', re: /(^|\.)(seznam\.cz)$/, weights: { CZ: 0.15, SK: 0.03 }, base: 0.0002 },
];
const TLD_FIXUPS = { uk: 'GB', su: 'RU', eu: null, io: null, co: null, ai: null, me: null, tv: null, fm: null, gg: null, ac: null };
const CRAWLER_RE = /bot\b|crawl|spider|slurp|facebookexternalhit|facebookcatalog|embedly|quora link preview|outbrain|pinterest|vkshare|w3c_validator|whatsapp|telegrambot|discordbot|slackbot|twitterbot|linkedinbot|applebot|bingbot|googlebot|google-inspectiontool|adsbot|mediapartners|yandex(bot|images|metrika)|baiduspider|duckduckbot|petalbot|gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic|perplexitybot|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot|headlesschrome|lighthouse|pagespeed|prerender|phantomjs|puppeteer|playwright/i;
const SENSITIVE = {
UA: { ru: { other: 0.22, first: 0.5 } },
GE: { ru: { other: 0.35, first: 0.85 } },
LV: { ru: { other: 0.4, first: 1 } },
LT: { ru: { other: 0.35, first: 1 }, pl: { other: 0.8, first: 1 } },
EE: { ru: { other: 0.4, first: 1 } },
MD: { ru: { other: 0.75, first: 1 } },
PL: { ru: { other: 0.6, first: 1 }, de: { other: 0.9, first: 1 } },
FI: { ru: { other: 0.6, first: 1 } },
TW: { 'zh-Hans': { other: 0.3, first: 1 } },
HK: { 'zh-Hans': { other: 0.45, first: 1 } },
MO: { 'zh-Hans': { other: 0.6, first: 1 } },
XK: { sr: { other: 0.2, first: 1 } },
HR: { sr: { other: 0.5, first: 1 } },
CY: { tr: { other: 0.3, first: 1 } },
AM: { az: { other: 0.1, first: 1 }, tr: { other: 0.3, first: 1 } },
AZ: { hy: { other: 0.1, first: 1 } },
PK: { hi: { other: 0.4, first: 1 } },
KR: { ja: { other: 0.7, first: 1 } },
IE: { },
};
Object.defineProperty(__exports, "APP_HINTS", { enumerable: true, get: () => APP_HINTS });
Object.defineProperty(__exports, "REFERRER_HINTS", { enumerable: true, get: () => REFERRER_HINTS });
Object.defineProperty(__exports, "TLD_FIXUPS", { enumerable: true, get: () => TLD_FIXUPS });
Object.defineProperty(__exports, "CRAWLER_RE", { enumerable: true, get: () => CRAWLER_RE });
Object.defineProperty(__exports, "SENSITIVE", { enumerable: true, get: () => SENSITIVE });
  });
  __def("src/data/networks.js", function (__exports, __req) {
const HOSTING_ASNS = new Set([
16509, 14618, 8987, // Amazon / AWS
15169, 396982, 19527, 36040, // Google, Google Cloud
8075, 8068, 8069, // Microsoft / Azure
14061, // DigitalOcean
16276, 35540, // OVHcloud
24940, 213230, // Hetzner
63949, // Linode / Akamai Cloud
20473, // Vultr (Choopa)
51167, 40021, // Contabo
60781, 16265, 28753, 30633, 59253, 7203, 38731, // Leaseweb
9009, // M247 (huge VPN host)
60068, 212238, // Datacamp / CDN77 (VPN-heavy)
8560, // IONOS
12876, // Scaleway
31898, // Oracle Cloud
45102, 37963, // Alibaba Cloud
132203, 45090, // Tencent Cloud
136907, 55990, // Huawei Cloud
199524, 202422, // G-Core
47583, // Hostinger
53667, // FranTech / BuyVM
40676, // Psychz
8100, // QuadraNet
36352, // ColoCrossing
54290, // Hostwinds
21859, // Zenlayer
62240, // Clouvider
3258, // xTom
46606, // Unified Layer
26496, // GoDaddy
19318, // Interserver
22612, // Namecheap
7979, // Servers.com
23470, // ReliableSite
29802, // Hivelocity
32244, // Liquid Web
49981, // WorldStream
43350, // NForce
51852, // Private Layer
202425, // IP Volume
6939, // Hurricane Electric (tunnels)
20940, 16625, 21342, // Akamai
9370, // Sakura Internet
9123, // Timeweb (RU-owned)
49505, 50340, // Selectel (RU-owned)
210644, // Aeza Group (RU-owned, EU servers)
44477, // Stark Industries / PQ Hosting
48282, // VDSina
198610, // Beget
197695, // REG.RU
57043, // HOSTKEY
13238, // Yandex (incl. Yandex Cloud)
]);
const VPN_ASNS = new Set([
39351, // 31173 Services AB — Mullvad
136787, // TEFINCOM — NordVPN
147049, // PacketHub — NordVPN
]);
const RELAY_ASNS = new Set([
36183, // Akamai — iCloud Private Relay egress
13335, // Cloudflare — WARP / Private Relay partner
54113, // Fastly — iCloud Private Relay partner
22616, 62044, 53813, // Zscaler
]);
const SATELLITE_ASNS = new Set([
14593, // SpaceX Starlink
27277, // Viasat
6621, // HughesNet
]);
const CRAWLER_ASNS = new Set([
62041, 59930, 211157, // Telegram link previews
32934, // Meta crawlers
]);
const NAME_PATTERNS = {
vpn: /\b(nord ?vpn|tefincom|packethub|express ?vpn|surfshark|proton ?(ag|vpn)|mullvad|31173 services|private internet access|cyberghost|ipvanish|hide\.?me|windscribe|torguard|purevpn|hotspot shield|pango|kape|vyprvpn|golden frog|zenmate|tunnelbear|astrill|ivpn|airvpn|perfect privacy|hidemyass|veepn|urban vpn|betternet|psiphon|lantern|amnezia|vpn)\b/i,
relay: /\b(icloud private relay|private relay|cloudflare warp|zscaler|netskope|cisco umbrella|opendns|forcepoint|prisma access|iboss|menlo security|cato networks)\b/i,
satellite: /\b(starlink|space exploration technologies|spacex|viasat|hughes ?net|oneweb|eutelsat)\b/i,
hosting: /\b(amazon|aws|google cloud|google llc|microsoft|azure|digitalocean|digital ocean|ovh|hetzner|linode|akamai|vultr|choopa|contabo|leaseweb|m247|datacamp|cdn77|ionos|1&1|scaleway|online s\.?a\.?s|oracle|alibaba|aliyun|tencent|huawei cloud|g-?core|hostinger|frantech|buyvm|psychz|quadranet|colocrossing|hostwinds|zenlayer|clouvider|xtom|unified layer|godaddy|interserver|namecheap|servers\.com|reliablesite|hivelocity|liquid ?web|worldstream|nforce|private layer|ip volume|hurricane electric|sakura internet|timeweb|selectel|aeza|stark industries|pq hosting|vdsina|beget|reg\.ru|hostkey|firstvds|firstbyte|ruvds|justhost|fornex|smartape|veesp|serverius|hosting|hoster|datacenter|data center|dedicated|colocation|vps|vds|cloud|server)\b/i,
mobile: /\b(mobile|cellular|wireless|lte|5g|kyivstar|lifecell|vodafone ukraine|megafon|beeline|mts|tele2|t2 mobile|t-mobile|verizon wireless|at&t mobility|jio|airtel|telkomsel|indosat|turkcell|vodafone|orange|play|plus gsm)\b/i,
};
const HOST_COMMUNITIES = [
{
id: 'ru-hosting',
label: 'Russian-owned hosting popular with RU-speaking VPN sellers',
asns: [9123, 49505, 50340, 210644, 44477, 48282, 198610, 197695, 57043, 13238],
pattern: /\b(aeza|timeweb|selectel|vdsina|beget|reg\.ru|hostkey|firstvds|firstbyte|ruvds|justhost|stark industries|pq hosting|fornex|smartape|veesp|yandex|vk cloud|mail\.ru|sbercloud|cloud\.ru)\b/i,
weights: { RU: 0.3, BY: 0.25, KZ: 0.2, KG: 0.2, UZ: 0.15, TJ: 0.15, TM: 0.15, AM: 0.12, AZ: 0.1, MD: 0.08, UA: 0.03, GE: 0.04 },
base: 0.012,
},
{
id: 'cn-cloud',
label: 'Chinese cloud (Alibaba / Tencent / Huawei)',
asns: [45102, 37963, 132203, 45090, 136907, 55990],
pattern: /\b(alibaba|aliyun|tencent|huawei cloud)\b/i,
weights: { CN: 0.3, HK: 0.12, MO: 0.12, TW: 0.05, SG: 0.06, MY: 0.04 },
base: 0.01,
},
];
const VPN_EXITS = {
US: 0.26, NL: 0.11, DE: 0.11, GB: 0.07, FI: 0.04, SE: 0.04, FR: 0.04, CH: 0.03, SG: 0.03, JP: 0.03,
CA: 0.03, HK: 0.03, PL: 0.02, LV: 0.015, EE: 0.015, TR: 0.015, ES: 0.015, LT: 0.01, KZ: 0.01, AE: 0.01,
IT: 0.01, AT: 0.01, CZ: 0.01, RO: 0.01, BG: 0.01, MD: 0.01, RU: 0.01, AU: 0.01, BR: 0.01, IN: 0.01,
KR: 0.01, TW: 0.01, UA: 0.005, IL: 0.005, ZA: 0.005, MX: 0.005, AR: 0.005, NO: 0.005, DK: 0.005,
BE: 0.005, IE: 0.005, PT: 0.005, RS: 0.005, HU: 0.005, GR: 0.004, IS: 0.004, LU: 0.004, IR: 0.002,
};
const VPN_EXIT_FLOOR = 0.0015;
const SAME_COUNTRY_EXIT = { default: 0.15, RU: 0.03, BY: 0.04, CN: 0.02, IR: 0.02, TM: 0.02, MM: 0.03, AE: 0.05, TR: 0.06, SA: 0.06, QA: 0.06, PK: 0.08, CU: 0.03, VE: 0.06 };
const STARLINK_POPS = ['US', 'PL', 'DE', 'GB', 'FR', 'NL', 'IT', 'ES', 'UA', 'JP', 'AU', 'BR', 'CL', 'MX', 'CA', 'NG', 'KE', 'PH'];
Object.defineProperty(__exports, "HOSTING_ASNS", { enumerable: true, get: () => HOSTING_ASNS });
Object.defineProperty(__exports, "VPN_ASNS", { enumerable: true, get: () => VPN_ASNS });
Object.defineProperty(__exports, "RELAY_ASNS", { enumerable: true, get: () => RELAY_ASNS });
Object.defineProperty(__exports, "SATELLITE_ASNS", { enumerable: true, get: () => SATELLITE_ASNS });
Object.defineProperty(__exports, "CRAWLER_ASNS", { enumerable: true, get: () => CRAWLER_ASNS });
Object.defineProperty(__exports, "NAME_PATTERNS", { enumerable: true, get: () => NAME_PATTERNS });
Object.defineProperty(__exports, "HOST_COMMUNITIES", { enumerable: true, get: () => HOST_COMMUNITIES });
Object.defineProperty(__exports, "VPN_EXITS", { enumerable: true, get: () => VPN_EXITS });
Object.defineProperty(__exports, "VPN_EXIT_FLOOR", { enumerable: true, get: () => VPN_EXIT_FLOOR });
Object.defineProperty(__exports, "SAME_COUNTRY_EXIT", { enumerable: true, get: () => SAME_COUNTRY_EXIT });
Object.defineProperty(__exports, "STARLINK_POPS", { enumerable: true, get: () => STARLINK_POPS });
  });
  __def("src/providers/classify.js", function (__exports, __req) {
const { HOSTING_ASNS, VPN_ASNS, RELAY_ASNS, SATELLITE_ASNS, CRAWLER_ASNS, NAME_PATTERNS, HOST_COMMUNITIES } = __req("src/data/networks.js");
const STRONG_HOST_NAME = /\b(amazon|aws|google cloud|microsoft|azure|digitalocean|ovh|hetzner|linode|vultr|choopa|contabo|leaseweb|m247|datacamp|cdn77|scaleway|oracle cloud|alibaba|aliyun|tencent cloud|huawei cloud|g-?core|hostinger|frantech|buyvm|psychz|quadranet|colocrossing|hostwinds|zenlayer|clouvider|xtom|worldstream|nforce|timeweb|selectel|aeza|stark industries|pq hosting|vdsina|beget|hostkey|firstvds|ruvds)\b/i;
const MOBILE_REASON = 'Mobile carrier — roaming SIMs report their HOME country';
function asnNumber(value) {
if (value === undefined || value === null || value === '') return null;
if (typeof value === 'number') return value;
const m = /(\d{1,10})/.exec(String(value));
return m ? Number(m[1]) : null;
}
function classifyNetwork(net = {}) {
const asn = asnNumber(net.asn);
const name = [net.org, net.isp, net.asnName].filter(Boolean).join(' · ');
const flags = net.flags || {};
const reasons = [];
const positives = [];
let type = null;
const add = (score, why) => {
positives.push(score);
reasons.push(why);
};
if (flags.tor) {
type = 'tor';
add(0.98, `Tor exit node${flags.torSource ? ` (${flags.torSource})` : ''}`);
}
if (flags.relay || (asn && RELAY_ASNS.has(asn)) || NAME_PATTERNS.relay.test(name)) {
type = type || 'relay';
reasons.push(flags.relay ? `Privacy relay${flags.relaySource ? ` (${flags.relaySource})` : ''} — keeps your rough location` : `Relay network ${asn ? `AS${asn}` : name} — location-preserving`);
}
if (flags.vpn) add(0.93, `VPN exit${flags.vpnSource ? ` (${flags.vpnSource})` : ''}`);
if (asn && VPN_ASNS.has(asn)) add(0.95, `AS${asn} belongs to a commercial VPN operator`);
else if (NAME_PATTERNS.vpn.test(name)) add(0.88, `Network name looks like a VPN: “${name}”`);
if (flags.proxy) add(0.85, `Proxy${flags.proxySource ? ` (${flags.proxySource})` : ''}`);
if (flags.hosting) add(0.86, `Datacenter range${flags.hostingSource ? ` (${flags.hostingSource})` : ''}`);
if (asn && HOSTING_ASNS.has(asn)) add(0.86, `AS${asn} is a hosting / cloud network`);
else if (STRONG_HOST_NAME.test(name)) add(0.82, `“${name}” is a hosting company`);
else if (NAME_PATTERNS.hosting.test(name)) add(0.55, `“${name}” sounds like hosting`);
let satellite = Boolean(flags.satellite) || (asn && SATELLITE_ASNS.has(asn)) || NAME_PATTERNS.satellite.test(name);
const crawler = Boolean(asn && CRAWLER_ASNS.has(asn));
let anonymized = null;
if (positives.length) {
anonymized = 1 - positives.reduce((acc, s) => acc * (1 - s), 1);
} else if (net.checked) {
anonymized = 0.04; // a detector looked and found nothing
} else if (name || asn) {
anonymized = 0.12; // we know the network and it does not look like hosting
}
if (type === 'relay' && positives.length === 0) anonymized = 0.08;
if (!type) {
if (positives.length && anonymized >= 0.5) type = flags.vpn || (asn && VPN_ASNS.has(asn)) || NAME_PATTERNS.vpn.test(name) ? 'vpn' : 'datacenter';
else if (satellite) type = 'satellite';
else if (flags.mobile || (NAME_PATTERNS.mobile.test(name) && !positives.length)) type = 'mobile';
else if (name || asn) type = 'residential';
else type = 'unknown';
}
if (satellite && type !== 'tor') reasons.push('Satellite ISP — IP country is often the ground station, not the dish');
if (type === 'mobile') reasons.push(MOBILE_REASON);
let hint = null;
if (anonymized !== null && anonymized >= 0.5) {
for (const hc of HOST_COMMUNITIES) {
if ((asn && hc.asns.includes(asn)) || hc.pattern.test(name)) {
hint = hc;
reasons.push(hc.label);
break;
}
}
}
return { type, anonymized, reasons, hint, crawler, satellite: Boolean(satellite), asn, name };
}
Object.defineProperty(__exports, "asnNumber", { enumerable: true, get: () => asnNumber });
Object.defineProperty(__exports, "classifyNetwork", { enumerable: true, get: () => classifyNetwork });
Object.defineProperty(__exports, "MOBILE_REASON", { enumerable: true, get: () => MOBILE_REASON });
  });
  __def("src/data/diaspora.js", function (__exports, __req) {
const RAW = `
UA: PL 1500 DE 1250 CZ 390 GB 250 ES 240 IT 250 RO 190 SK 135 MD 120 NL 120 IE 110 AT 85 BE 90 FR 75 LT 80 LV 50 EE 45 PT 60 SE 45 DK 40 NO 85 FI 70 CH 70 BG 80 HU 50 US 600 CA 300 RU 1200 IL 50 TR 90 GE 30 KZ 40
RU: KZ 250 GE 100 AM 100 RS 150 TR 150 IL 120 DE 800 US 900 AE 120 CY 50 TH 60 ID 30 AR 20 FI 80 ES 120 IT 60 FR 80 GB 120 CA 120 ME 30 KG 50 UZ 30 CZ 50 PL 50 BY 150 LV 30 EE 20 LT 15 PT 40 NL 40 AT 40 CH 30 BG 40 VN 20 MN 10 UA 100
BY: PL 220 LT 70 RU 500 UA 40 GE 25 DE 60 US 60 CZ 30 LV 20 IL 20
KZ: RU 600 DE 600 US 30 KR 20 TR 20
UZ: RU 1200 KZ 250 TR 120 KR 80 US 70 AE 30 PL 30
TJ: RU 800 KZ 20
KG: RU 550 KZ 60 TR 40 KR 30 US 20
TM: TR 200 RU 100
AZ: RU 500 TR 120 UA 30 DE 30 US 40 GE 50
AM: RU 900 US 450 FR 250 GE 100 UA 40 DE 30 ES 20
GE: RU 300 GR 120 IT 60 US 60 TR 50 DE 40 ES 30 IL 30
MD: RU 250 IT 150 RO 120 DE 60 FR 30 GB 40 PT 20 ES 20 IL 20 US 30 IE 10
PL: GB 750 DE 900 IE 100 NL 160 NO 100 US 400 FR 60 IT 80 BE 70 SE 100 IS 25 AT 60 ES 40 CZ 20 DK 40 CA 100
CZ: SK 50 DE 60 GB 45 AT 40 US 30 CH 20
SK: CZ 120 DE 40 GB 80 AT 50 HU 20 IE 10
HU: DE 200 AT 100 GB 100 US 50 CH 25 NL 20
RO: IT 1000 ES 600 DE 900 GB 500 FR 150 AT 150 BE 90 US 200 NL 50 IE 30 DK 30 SE 30 CA 40 HU 20 IL 20
BG: DE 400 GB 150 ES 120 GR 80 TR 200 US 60 IT 50 NL 40 FR 30 CY 20
RS: DE 250 AT 150 CH 100 US 50 FR 40 SE 20 IT 30
HR: DE 450 AT 110 IE 20 IT 20 US 40 AU 30 CH 30 CA 20
BA: DE 220 AT 160 HR 400 SI 100 CH 60 SE 60 US 100 RS 100
AL: IT 450 GR 400 DE 70 GB 60 US 120 FR 40 CA 20
XK: DE 300 CH 150 AT 50 IT 40 SE 30 FR 40 US 30
MK: DE 120 IT 60 CH 60 AT 30 US 40 AU 40
SI: DE 40 AT 30
GR: DE 350 GB 80 US 150 AU 90 CY 50 IT 30 NL 20 CA 30
TR: DE 1500 NL 400 FR 300 AT 300 BE 200 GB 150 US 200 SE 50 CH 120 DK 40 AZ 30 NO 20 AU 50 SA 100 AE 50 RU 50 CY 100
DE: AT 220 CH 320 US 400 ES 150 GB 150 NL 80 FR 120 IT 50 PL 80 TR 50 AU 50 CA 50
AT: DE 200 CH 50
CH: DE 90 FR 200 US 70 IT 50 GB 40 ES 30 AT 20
FR: GB 150 BE 180 CH 160 ES 120 US 150 DE 120 CA 140 IT 60 LU 50 MA 50 IL 50 PT 30 AE 30
IT: DE 700 CH 320 FR 300 GB 400 BE 160 US 300 ES 260 BR 100 AR 100 AU 80 NL 40 AT 30 CA 50
ES: FR 180 DE 160 GB 200 US 150 CH 100 BE 60 AR 100 MX 80 NL 40 IE 20
PT: FR 600 CH 260 GB 200 DE 150 LU 100 ES 100 US 150 BR 100 CA 140 BE 50 AO 100 NL 20 MZ 20
NL: BE 120 DE 120 GB 60 US 100 ES 50 CA 50 AU 40 FR 40
BE: FR 100 NL 50 ES 40 LU 30 DE 40 CH 30 GB 30 US 30
GB: AU 1100 US 700 ES 300 CA 500 NZ 200 IE 300 FR 150 DE 120 AE 200 NL 40 IT 60 CH 40 PT 50 CY 50 ZA 150 SG 40 HK 30
IE: GB 450 US 150 AU 100 CA 50
SE: NO 50 FI 30 DK 40 US 30 GB 40 ES 30 DE 40
NO: SE 40 DK 20 US 20 GB 20 ES 20
DK: SE 40 NO 20 DE 30 GB 30 US 20
FI: SE 150 EE 10 US 20 DE 15 NO 15 ES 20
EE: FI 50 GB 15 SE 10
LV: GB 100 IE 25 DE 30 NO 15 SE 10 US 20 RU 30
LT: GB 180 NO 40 DE 40 IE 35 US 40 ES 15 SE 15 DK 15 NL 15 PL 10 RU 30
IS: DK 10 NO 10
CY: GB 60 GR 30 AU 20
MT: GB 30 AU 30
US: CA 300 MX 800 GB 200 DE 150 IL 200 JP 60 KR 150 FR 70 ES 60 IT 50 CR 40 PH 50 AU 80 IN 50 CN 70 BR 30 CO 30 DO 30 AE 50 TH 30 VN 20 NL 20 PT 20 IE 20
CA: US 800 GB 80 FR 40 HK 300 AU 30 LB 30 CN 30 AE 40
MX: US 11000 CA 90 ES 60 DE 20 GT 20
GT: US 1100 MX 50 BZ 20
SV: US 1400 CA 50 GT 20 CR 20 MX 20
HN: US 800 ES 150 MX 30 NI 20 SV 20
NI: CR 300 US 300 ES 50 PA 30
CR: US 100 NI 20 PA 20
PA: US 120
CU: US 1400 ES 150 MX 50 IT 30 VE 20 DO 20
DO: US 1300 ES 180 IT 40 PR 60 VE 20
HT: US 700 DO 500 CA 120 FR 80 CL 200 BR 100 BS 30
JM: US 800 GB 150 CA 150
TT: US 250 CA 70 GB 30
PR: US 1900
CO: US 900 VE 400 ES 600 EC 200 CL 200 PA 120 CA 80 MX 70 PE 100 AR 60 CR 40 IT 30 DE 20 GB 30 AU 30 FR 30
VE: CO 2800 PE 1500 BR 600 CL 550 EC 450 US 600 ES 450 AR 160 PA 150 DO 120 MX 100 CR 30 UY 30 TT 40 IT 50 PT 30 CA 30 GY 20
EC: US 500 ES 400 IT 80 CL 30 CO 30 PE 20
PE: US 450 AR 200 CL 260 ES 250 IT 100 JP 50 VE 40 CO 20 BO 20 BR 30 CA 30 MX 20 AU 20 EC 20
BO: AR 400 ES 160 CL 150 BR 100 US 90 IT 30 PE 20
CL: AR 100 US 120 ES 80 SE 30 VE 20 CA 30 AU 30 BR 20 PE 20 MX 20
AR: ES 350 US 230 IT 90 CL 90 PY 60 BR 50 UY 50 MX 30 IL 20 CA 20 AU 20 DE 20 FR 30
UY: AR 130 ES 70 US 60 BR 40 AU 10
PY: AR 700 ES 90 BR 50 US 30
BR: US 600 PT 500 JP 200 PY 250 GB 200 ES 150 IT 100 DE 100 FR 100 IE 70 CA 60 AR 80 CH 60 UY 30 BE 50 NL 30 AU 50 AO 20 BO 30
GY: US 300 CA 100 GB 40 TT 30 SR 20
SR: NL 200 US 20
BZ: US 50
CN: US 2500 CA 700 AU 650 JP 800 KR 800 GB 400 SG 400 DE 150 IT 300 FR 150 NZ 150 ES 200 TH 100 AE 200 RU 100 KZ 50 NL 80 HK 1000 MO 300 TW 350 MY 50 ID 50 VN 50 BR 60 AR 100 ZA 100 NG 30 PH 30 IE 20
TW: US 450 CN 400 JP 70 CA 120 AU 90 VN 20 MY 20 SG 20 HK 30 TH 20 NZ 20 GB 20
HK: CA 300 GB 300 AU 100 US 200 TW 50 CN 300 SG 20 NZ 30 MO 20
KR: US 1000 CN 250 JP 450 CA 240 AU 150 VN 170 PH 50 DE 40 NZ 30 GB 40 TH 20 SG 20 BR 50 AR 20
JP: US 420 CN 100 AU 100 TH 80 CA 70 GB 65 BR 50 DE 45 KR 40 FR 40 SG 35 MY 25 TW 20 VN 20 PH 20 NZ 20 HK 20 ID 20
VN: US 1500 JP 550 KR 300 TW 300 AU 320 CA 250 FR 300 DE 200 CZ 60 PL 30 RU 50 MY 30 TH 30 KH 100 LA 20 GB 60 NO 25 SE 20 SG 20
TH: US 300 KR 200 JP 60 TW 70 MY 60 DE 60 AU 80 GB 50 SE 40 IL 30 SG 20 NO 20
MY: SG 1100 AU 180 GB 70 US 80 BN 70 NZ 20 CA 20 HK 20 TW 20
SG: MY 100 AU 70 GB 60 US 40 CN 20 HK 10
ID: MY 1500 SA 300 TW 280 HK 150 SG 150 US 120 JP 150 KR 40 NL 50 AE 100 AU 90 QA 30 KW 30 BN 40
PH: US 2000 CA 950 SA 900 AE 750 QA 250 KW 250 JP 320 AU 330 HK 200 SG 220 IT 170 GB 130 MY 100 TW 160 KR 70 NZ 70 ES 50 OM 50 BH 50 IL 30 CY 30 DE 30 NO 30 IE 20
IN: US 4800 AE 3500 SA 2500 GB 1700 CA 1700 KW 1000 OM 700 QA 800 AU 800 NZ 120 SG 650 MY 250 BH 300 DE 250 IT 200 NP 500 IE 80 FR 70 NL 60 SE 50 CH 30 JP 40 KR 20 HK 40 IL 30 TH 70 KE 50
PK: SA 2500 AE 1500 GB 1600 US 550 OM 250 QA 170 KW 120 CA 300 IT 150 ES 100 DE 120 BH 100 AU 100 FR 50 GR 50 NO 50 CN 30 MY 50
BD: SA 2000 AE 1000 IN 2000 MY 500 GB 650 KW 300 OM 700 QA 400 US 300 IT 170 SG 150 BH 150 JO 100 CA 100 AU 80 MV 70 JP 30 KR 30 FR 30 ES 30 PT 30 LB 50 GR 20
NP: IN 700 QA 400 SA 350 MY 400 AE 250 KW 100 KR 60 JP 150 US 200 AU 150 GB 80 OM 40 BH 30 PT 20 MT 20
LK: SA 200 KW 150 QA 150 AE 150 IT 100 GB 150 AU 140 CA 150 IN 100 OM 30 MV 20 JO 30 KR 30 JP 30 CY 20 IL 20 FR 50 DE 50 CH 40 NO 20
MM: TH 2000 MY 300 SG 150 CN 200 US 200 IN 100 JP 80 KR 40 AU 40
KH: TH 1200 KR 50 MY 50 US 200 FR 50 AU 40 JP 20 SG 10
LA: TH 900 US 200 FR 30 AU 15 CA 15
AF: IR 3500 PK 2500 DE 450 TR 200 US 200 GB 80 AT 50 SE 50 FR 50 NL 40 CA 70 AU 50 IN 20 TJ 20 UZ 20 AE 100 RU 20 GR 30 NO 20 CH 20 IT 20
IR: US 450 DE 180 TR 150 CA 200 AE 150 GB 120 SE 80 AU 70 FR 50 NL 40 AT 30 IT 30 GE 20 IQ 30 DK 20 NO 20 BE 15 CH 15 ES 15
IQ: TR 150 DE 260 SE 150 US 250 IR 100 JO 70 FI 30 NL 50 GB 70 DK 30 NO 30 AU 60 CA 50 AT 40 LB 30 AE 30 BE 30 CH 20
SY: TR 3000 LB 1300 DE 950 JO 650 IQ 260 EG 150 SE 200 AT 100 NL 120 SA 300 AE 150 FR 50 DK 40 NO 40 US 100 CA 100 GR 40 KW 50 QA 50 BE 40 CH 30 GB 40 ES 20 IT 20 RU 20
LB: US 130 CA 100 AU 100 FR 100 AE 100 DE 50 KW 40 QA 40 SA 50
JO: SA 400 AE 200 US 100 KW 100 QA 50 DE 30 GB 20 CA 30
PS: JO 2200 LB 250 SY 300 SA 300 AE 100 KW 50 US 100 EG 70 DE 100 QA 50
EG: SA 1200 AE 500 KW 450 JO 300 QA 200 US 250 IT 150 GB 50 DE 50 FR 50 CA 70 AU 50 LY 300 OM 50 BH 30 LB 20 GR 20
SD: SA 500 EG 1200 AE 100 TD 700 SS 500 LY 100 QA 30 KW 30 GB 20 US 50 UG 50 ET 50
YE: SA 1500 AE 100 US 80 EG 50 OM 50 GB 30 DJ 30 MY 20
LY: TN 100 EG 50 TR 30 GB 20 IT 20 MT 10
MA: FR 1300 ES 900 IT 420 BE 500 NL 400 DE 200 CA 100 US 100 SA 50 AE 50 QA 20 GB 50 SE 20 CH 20
DZ: FR 1700 ES 70 CA 70 BE 30 IT 30 GB 30 DE 20 US 30 CH 20 TN 20 QA 20 SA 20 AE 20
TN: FR 450 IT 200 DE 100 CA 40 BE 30 CH 20 SA 30 AE 30 QA 40 LY 50 GB 20 US 20
NG: GB 300 US 450 CA 100 ZA 50 GH 100 IE 40 IT 60 DE 60 AE 50 FR 20 BJ 100 CM 100 ES 20 MY 20 CN 20 NL 15
GH: US 200 GB 120 NG 100 CA 40 IT 50 DE 40 CI 50 NL 20 ZA 20 ES 20
KE: US 160 GB 140 UG 50 TZ 50 CA 50 AU 40 DE 20 SA 100 AE 80 QA 50
ET: US 300 SA 250 IL 160 SD 100 DJ 30 KE 50 CA 40 GB 30 SE 20 DE 25 NO 20 AE 50 LB 30 KW 30 QA 20 ZA 50
SO: KE 600 ET 300 YE 250 US 160 GB 120 SE 70 NO 40 DK 25 NL 40 CA 70 DE 40 FI 25 SA 50 AE 30 ZA 30 UG 50 DJ 30
ER: ET 200 SD 150 IL 30 DE 75 SE 40 US 50 GB 30 CH 40 NO 25 IT 20 SA 30 NL 25 CA 20
SS: UG 900 SD 800 ET 400 KE 150 US 20 AU 20 CA 20
UG: KE 50 GB 40 US 50 SA 50 AE 50 ZA 20 CA 20
TZ: KE 50 GB 30 US 30 CA 20 OM 50 AE 30 ZA 20
RW: UG 100 BE 30 FR 20 US 30 CA 20
BI: TZ 250 RW 50 CD 50 UG 50 BE 20 FR 10
CD: AO 500 CG 300 UG 500 RW 80 BI 60 ZA 100 FR 100 BE 100 US 30 CA 50 TZ 80 ZM 50 KE 30 GB 20 BR 20 DE 20
CG: FR 60 GA 30 BE 20 US 10
CM: FR 120 NG 100 US 60 GA 50 DE 40 BE 30 GB 20 CA 40 TD 30 GQ 30 IT 20 CH 10
CI: FR 120 US 30 IT 40 GH 30 SN 20 CA 20 BE 10 MA 20
SN: FR 160 IT 120 ES 90 GM 60 MR 40 ML 30 US 30 CI 30 GA 20 BE 15 MA 20 CA 15
ML: CI 800 FR 120 BF 100 SN 100 GN 50 MR 50 NE 30 ES 30 GA 30 CG 30 US 20 DZ 50
BF: CI 1300 ML 60 GH 60 FR 20 IT 20 NE 20 US 10
NE: NG 200 CI 100 BJ 50 GH 50 FR 10 DZ 50 LY 50 BF 30 ML 30 TD 30
GN: SN 100 CI 100 ML 50 FR 40 US 30 BE 15 ES 10 DE 10
BJ: NG 500 CI 100 GA 30 FR 30 US 10
TG: GH 100 NG 50 BJ 100 CI 50 FR 30 DE 10 US 10
MG: FR 140 US 10 RE 20 MU 10 CA 10
MU: GB 50 FR 40 AU 30 CA 20 ZA 10 IN 10 RE 10
ZA: GB 220 AU 200 US 110 NZ 70 CA 50 AE 60 NL 30 IE 15 DE 20 IL 20 BW 30 NA 30 PT 20
ZW: ZA 1000 GB 150 MZ 50 BW 80 US 50 AU 40 CA 20 NZ 20 ZM 30 IE 10
ZM: ZA 50 GB 20 US 20
MW: ZA 200 ZM 50 GB 20 US 10 TZ 30
MZ: ZA 400 PT 100 MW 50 TZ 20 US 10
AO: PT 200 ZA 30 NA 50 BR 30 FR 20 GB 10 US 10
NA: ZA 50 GB 10 DE 10 BW 10
BW: ZA 70 GB 20 US 10
LS: ZA 400 GB 5
SZ: ZA 100
CV: PT 100 US 100 FR 30 NL 20 IT 20 ES 10 LU 10 BR 10 AO 20
GW: PT 50 SN 80 FR 20 ES 10
ST: PT 20 AO 10
LR: US 80 CI 30 GH 20 GB 10
SL: GB 30 US 50 GN 50 LR 20 GM 10
GM: GB 20 US 30 SN 50 ES 15 DE 10 IT 10 SE 10
MR: SN 50 FR 20 ES 20 ML 30 US 20
TD: CM 50 FR 10 SA 40
CF: CM 300 CD 200 TD 100 CG 30 FR 20
GA: FR 30 US 5
GQ: ES 30
DJ: FR 15 CA 5 GB 5
KM: FR 150 MG 20 YT 50 RE 30
SC: GB 10 AU 5
EH: DZ 170 ES 10 MR 30
RE: FR 100
YT: FR 50
AU: GB 120 NZ 80 US 100 CA 30 HK 20 SG 20 AE 20 JP 10 CN 20 ID 10 TH 10
NZ: AU 600 GB 70 US 40 CA 20
FJ: AU 70 NZ 70 US 40 CA 30 GB 10
PG: AU 30
WS: NZ 50 AU 50 US 20 AS 20
TO: NZ 30 AU 20 US 30
FM: US 50 GU 20
MH: US 30
BS: US 50
BB: US 60 GB 30 CA 30
LC: GB 30 US 30 CA 10
GD: US 30 GB 20 CA 10
VC: US 25 GB 15 CA 15
AG: US 30 GB 10
DM: US 20 GB 10
KN: US 15 GB 10
GP: FR 100
MQ: FR 100
GF: FR 20
AW: NL 30
CW: NL 100
SX: NL 10
BM: GB 10 US 10
VI: US 50
GL: DK 20
FO: DK 30
IL: US 200 CA 50 GB 30 FR 30 DE 30 RU 30 AU 15 CY 10 PT 10
`;
const DIASPORA = {};
for (const raw of RAW.split('\n')) {
const line = raw.trim();
if (!line) continue;
const [origin, rest] = line.split(':');
const tokens = rest.trim().split(/\s+/);
const map = (DIASPORA[origin] = DIASPORA[origin] || {});
for (let i = 0; i + 1 < tokens.length; i += 2) {
map[tokens[i]] = (map[tokens[i]] || 0) + Number(tokens[i + 1]);
}
}
Object.defineProperty(__exports, "DIASPORA", { enumerable: true, get: () => DIASPORA });
  });
  __def("src/data/timezones.js", function (__exports, __req) {
const ZONES = `Africa/Abidjan CI
Africa/Accra GH
Africa/Addis_Ababa ET
Africa/Algiers DZ
Africa/Asmara ER
Africa/Bamako ML
Africa/Bangui CF
Africa/Banjul GM
Africa/Bissau GW
Africa/Blantyre MW
Africa/Brazzaville CG
Africa/Bujumbura BI
Africa/Cairo EG
Africa/Casablanca MA
Africa/Ceuta ES:0.005
Africa/Conakry GN
Africa/Dakar SN
Africa/Dar_es_Salaam TZ
Africa/Djibouti DJ
Africa/Douala CM
Africa/El_Aaiun EH
Africa/Freetown SL
Africa/Gaborone BW
Africa/Harare ZW
Africa/Johannesburg ZA
Africa/Juba SS
Africa/Kampala UG
Africa/Khartoum SD
Africa/Kigali RW
Africa/Kinshasa CD:0.5
Africa/Lagos NG
Africa/Libreville GA
Africa/Lome TG
Africa/Luanda AO
Africa/Lubumbashi CD:0.5
Africa/Lusaka ZM
Africa/Malabo GQ
Africa/Maputo MZ
Africa/Maseru LS
Africa/Mbabane SZ
Africa/Mogadishu SO
Africa/Monrovia LR
Africa/Nairobi KE
Africa/Ndjamena TD
Africa/Niamey NE
Africa/Nouakchott MR
Africa/Ouagadougou BF
Africa/Porto-Novo BJ
Africa/Sao_Tome ST
Africa/Tripoli LY
Africa/Tunis TN
Africa/Windhoek NA
America/Adak US:0.0001111
America/Anchorage US:0.002
America/Anguilla AI
America/Antigua AG
America/Araguaina BR:0.007
America/Argentina/Buenos_Aires AR:0.65
America/Argentina/Catamarca AR:0.013
America/Argentina/Cordoba AR:0.22
America/Argentina/Jujuy AR:0.013
America/Argentina/La_Rioja AR:0.013
America/Argentina/Mendoza AR:0.013
America/Argentina/Rio_Gallegos AR:0.013
America/Argentina/Salta AR:0.013
America/Argentina/San_Juan AR:0.013
America/Argentina/San_Luis AR:0.013
America/Argentina/Tucuman AR:0.013
America/Argentina/Ushuaia AR:0.013
America/Aruba AW
America/Asuncion PY
America/Atikokan CA:0.0003333
America/Bahia BR:0.07
America/Bahia_Banderas MX:0.0265
America/Barbados BB
America/Belem BR:0.04
America/Belize BZ
America/Blanc-Sablon CA:0.0003333
America/Boa_Vista BR:0
America/Bogota CO
America/Boise US:0.003
America/Cambridge_Bay CA:0.0003333
America/Campo_Grande BR:0.013
America/Cancun MX:0.015
America/Caracas VE
America/Cayenne GF
America/Cayman KY
America/Chicago US:0.27
America/Chihuahua MX:0.02
America/Ciudad_Juarez MX:0.012
America/Costa_Rica CR
America/Coyhaique CL:0.005
America/Creston CA:0.0003333
America/Cuiaba BR:0.017
America/Curacao CW
America/Danmarkshavn GL:0.03333
America/Dawson CA:0.0003333
America/Dawson_Creek CA:0.0003333
America/Denver US:0.06
America/Detroit US:0.03
America/Dominica DM
America/Edmonton CA:0.12
America/Eirunepe BR:0
America/El_Salvador SV
America/Fort_Nelson CA:0.0003333
America/Fortaleza BR:0.1
America/Glace_Bay CA:0.0003333
America/Goose_Bay CA:0.0003333
America/Grand_Turk TC
America/Grenada GD
America/Guadeloupe GP
America/Guatemala GT
America/Guayaquil EC:0.98
America/Guyana GY
America/Halifax CA:0.03
America/Havana CU
America/Hermosillo MX:0.02
America/Indiana/Indianapolis US:0.015
America/Indiana/Knox US:0.0001111
America/Indiana/Marengo US:0.0001111
America/Indiana/Petersburg US:0.0001111
America/Indiana/Tell_City US:0.0001111
America/Indiana/Vevay US:0.0001111
America/Indiana/Vincennes US:0.0001111
America/Indiana/Winamac US:0.0001111
America/Inuvik CA:0.0003333
America/Iqaluit CA:0.0003333
America/Jamaica JM
America/Juneau US:0.0001111
America/Kentucky/Louisville US:0.004
America/Kentucky/Monticello US:0.0001111
America/Kralendijk BQ
America/La_Paz BO
America/Lima PE
America/Los_Angeles US:0.15
America/Lower_Princes SX
America/Maceio BR:0.016
America/Managua NI
America/Manaus BR:0.02
America/Marigot MF
America/Martinique MQ
America/Matamoros MX:0.02
America/Mazatlan MX:0.02
America/Menominee US:0.0001111
America/Merida MX:0.02
America/Metlakatla US:0.0001111
America/Mexico_City MX:0.72
America/Miquelon PM
America/Moncton CA:0.01
America/Monterrey MX:0.06
America/Montevideo UY
America/Montserrat MS
America/Nassau BS
America/New_York US:0.44
America/Nome US:0.0001111
America/Noronha BR:0
America/North_Dakota/Beulah US:0.0001111
America/North_Dakota/Center US:0.0001111
America/North_Dakota/New_Salem US:0.0001111
America/Nuuk GL:0.9
America/Ojinaga MX:0.0265
America/Panama PA
America/Paramaribo SR
America/Phoenix US:0.02
America/Port-au-Prince HT
America/Port_of_Spain TT
America/Porto_Velho BR:0.008
America/Puerto_Rico PR
America/Punta_Arenas CL:0.01
America/Rankin_Inlet CA:0.0003333
America/Recife BR:0.05
America/Regina CA:0.03
America/Resolute CA:0.0003333
America/Rio_Branco BR:0
America/Santarem BR:0
America/Santiago CL:0.98
America/Santo_Domingo DO
America/Sao_Paulo BR:0.72
America/Scoresbysund GL:0.03333
America/Sitka US:0.0001111
America/St_Barthelemy BL
America/St_Johns CA:0.015
America/St_Kitts KN
America/St_Lucia LC
America/St_Thomas VI
America/St_Vincent VC
America/Swift_Current CA:0.0003333
America/Tegucigalpa HN
America/Thule GL:0.03333
America/Tijuana MX:0.04
America/Toronto CA:0.61
America/Tortola VG
America/Vancouver CA:0.14
America/Whitehorse CA:0.0003333
America/Winnipeg CA:0.04
America/Yakutat US:0.0001111
Antarctica/Casey AQ:0.1
Antarctica/Davis AQ:0.1
Antarctica/DumontDUrville AQ:0.1
Antarctica/Macquarie AU:0.002
Antarctica/Mawson AQ:0.1
Antarctica/McMurdo AQ:0.1
Antarctica/Palmer AQ:0.1
Antarctica/Rothera AQ:0.1
Antarctica/Syowa AQ:0.1
Antarctica/Troll AQ:0.1
Antarctica/Vostok AQ:0.1
Arctic/Longyearbyen SJ
Asia/Aden YE
Asia/Almaty KZ:0.6
Asia/Amman JO
Asia/Anadyr RU:0
Asia/Aqtau KZ:0.04
Asia/Aqtobe KZ:0.05
Asia/Ashgabat TM
Asia/Atyrau KZ:0.04
Asia/Baghdad IQ
Asia/Bahrain BH
Asia/Baku AZ
Asia/Bangkok TH
Asia/Barnaul RU:0.016
Asia/Beirut LB
Asia/Bishkek KG
Asia/Brunei BN
Asia/Chita RU:0.007
Asia/Colombo LK
Asia/Damascus SY
Asia/Dhaka BD
Asia/Dili TL
Asia/Dubai AE
Asia/Dushanbe TJ
Asia/Famagusta CY:0.2
Asia/Gaza PS:0.5
Asia/Hebron PS:0.5
Asia/Ho_Chi_Minh VN
Asia/Hong_Kong HK
Asia/Hovd MN:0.08
Asia/Irkutsk RU:0.017
Asia/Jakarta ID:0.8
Asia/Jayapura ID:0.02
Asia/Jerusalem IL
Asia/Kabul AF
Asia/Kamchatka RU:0.002
Asia/Karachi PK
Asia/Kathmandu NP
Asia/Khandyga RU:0
Asia/Kolkata IN
Asia/Krasnoyarsk RU:0.04
Asia/Kuala_Lumpur MY:0.8
Asia/Kuching MY:0.2
Asia/Kuwait KW
Asia/Macau MO
Asia/Magadan RU:0.001
Asia/Makassar ID:0.15
Asia/Manila PH
Asia/Muscat OM
Asia/Nicosia CY:0.8
Asia/Novokuznetsk RU:0.018
Asia/Novosibirsk RU:0.02
Asia/Omsk RU:0.013
Asia/Oral KZ:0.04
Asia/Phnom_Penh KH
Asia/Pontianak ID:0.03
Asia/Pyongyang KP
Asia/Qatar QA
Asia/Qostanay KZ:0.05
Asia/Qyzylorda KZ:0.05
Asia/Riyadh SA
Asia/Sakhalin RU:0.003
Asia/Samarkand UZ:0.2
Asia/Seoul KR
Asia/Shanghai CN:0.97
Asia/Singapore SG
Asia/Srednekolymsk RU:0
Asia/Taipei TW
Asia/Tashkent UZ:0.8
Asia/Tbilisi GE
Asia/Tehran IR
Asia/Thimphu BT
Asia/Tokyo JP
Asia/Tomsk RU:0.007
Asia/Ulaanbaatar MN:0.9
Asia/Urumqi CN:0.03
Asia/Ust-Nera RU:0
Asia/Vientiane LA
Asia/Vladivostok RU:0.013
Asia/Yakutsk RU:0.006
Asia/Yangon MM
Asia/Yekaterinburg RU:0.08
Asia/Yerevan AM
Atlantic/Azores PT:0.025
Atlantic/Bermuda BM
Atlantic/Canary ES:0.045
Atlantic/Cape_Verde CV
Atlantic/Faroe FO
Atlantic/Madeira PT:0.025
Atlantic/Reykjavik IS
Atlantic/South_Georgia GS
Atlantic/St_Helena SH
Atlantic/Stanley FK
Australia/Adelaide AU:0.07
Australia/Brisbane AU:0.2
Australia/Broken_Hill AU:0.002
Australia/Darwin AU:0.01
Australia/Eucla AU:0.002
Australia/Hobart AU:0.02
Australia/Lindeman AU:0.002
Australia/Lord_Howe AU:0.002
Australia/Melbourne AU:0.26
Australia/Perth AU:0.11
Australia/Sydney AU:0.32
Europe/Amsterdam NL
Europe/Andorra AD
Europe/Astrakhan RU:0.007
Europe/Athens GR
Europe/Belgrade RS
Europe/Berlin DE:0.999
Europe/Bratislava SK
Europe/Brussels BE
Europe/Bucharest RO
Europe/Budapest HU
Europe/Busingen DE:0.001
Europe/Chisinau MD
Europe/Copenhagen DK
Europe/Dublin IE
Europe/Gibraltar GI
Europe/Guernsey GG
Europe/Helsinki FI
Europe/Isle_of_Man IM
Europe/Istanbul TR
Europe/Jersey JE
Europe/Kaliningrad RU:0.007
Europe/Kirov RU:0.009
Europe/Kyiv UA:0.97
Europe/Lisbon PT:0.95
Europe/Ljubljana SI
Europe/London GB
Europe/Luxembourg LU
Europe/Madrid ES:0.95
Europe/Malta MT
Europe/Mariehamn AX
Europe/Minsk BY
Europe/Monaco MC
Europe/Moscow RU:0.69
Europe/Oslo NO
Europe/Paris FR
Europe/Podgorica ME
Europe/Prague CZ
Europe/Riga LV
Europe/Rome IT
Europe/Samara RU:0.022
Europe/San_Marino SM
Europe/Sarajevo BA
Europe/Saratov RU:0.017
Europe/Simferopol UA:0.03,RU:0.01
Europe/Skopje MK
Europe/Sofia BG
Europe/Stockholm SE
Europe/Tallinn EE
Europe/Tirane AL
Europe/Ulyanovsk RU:0.008
Europe/Vaduz LI
Europe/Vatican VA
Europe/Vienna AT
Europe/Vilnius LT
Europe/Volgograd RU:0.017
Europe/Warsaw PL
Europe/Zagreb HR
Europe/Zurich CH
Indian/Antananarivo MG
Indian/Chagos IO
Indian/Christmas CX
Indian/Cocos CC
Indian/Comoro KM
Indian/Kerguelen TF
Indian/Mahe SC
Indian/Maldives MV
Indian/Mauritius MU
Indian/Mayotte YT
Indian/Reunion RE
Pacific/Apia WS
Pacific/Auckland NZ:0.99
Pacific/Bougainville PG:0.5
Pacific/Chatham NZ:0.01
Pacific/Chuuk FM:0.3333
Pacific/Easter CL:0.005
Pacific/Efate VU
Pacific/Fakaofo TK
Pacific/Fiji FJ
Pacific/Funafuti TV
Pacific/Galapagos EC:0.02
Pacific/Gambier PF:0.3333
Pacific/Guadalcanal SB
Pacific/Guam GU
Pacific/Honolulu US:0.004
Pacific/Kanton KI:0.3333
Pacific/Kiritimati KI:0.3333
Pacific/Kosrae FM:0.3333
Pacific/Kwajalein MH:0.5
Pacific/Majuro MH:0.5
Pacific/Marquesas PF:0.3333
Pacific/Midway UM:0.5
Pacific/Nauru NR
Pacific/Niue NU
Pacific/Norfolk NF
Pacific/Noumea NC
Pacific/Pago_Pago AS
Pacific/Palau PW
Pacific/Pitcairn PN
Pacific/Pohnpei FM:0.3333
Pacific/Port_Moresby PG:0.5
Pacific/Rarotonga CK
Pacific/Saipan MP
Pacific/Tahiti PF:0.3333
Pacific/Tarawa KI:0.3333
Pacific/Tongatapu TO
Pacific/Wake UM:0.5
Pacific/Wallis WF`;
const ALIASES = `Africa/Asmera=Africa/Asmara
Africa/Timbuktu=Africa/Bamako
America/Argentina/ComodRivadavia=America/Argentina/Catamarca
America/Atka=America/Adak
America/Buenos_Aires=America/Argentina/Buenos_Aires
America/Catamarca=America/Argentina/Catamarca
America/Coral_Harbour=America/Atikokan
America/Cordoba=America/Argentina/Cordoba
America/Ensenada=America/Tijuana
America/Fort_Wayne=America/Indiana/Indianapolis
America/Godthab=America/Nuuk
America/Indianapolis=America/Indiana/Indianapolis
America/Jujuy=America/Argentina/Jujuy
America/Knox_IN=America/Indiana/Knox
America/Louisville=America/Kentucky/Louisville
America/Mendoza=America/Argentina/Mendoza
America/Montreal=America/Toronto
America/Nipigon=America/Toronto
America/Pangnirtung=America/Iqaluit
America/Porto_Acre=America/Rio_Branco
America/Rainy_River=America/Winnipeg
America/Rosario=America/Argentina/Cordoba
America/Santa_Isabel=America/Tijuana
America/Shiprock=America/Denver
America/Thunder_Bay=America/Toronto
America/Virgin=America/St_Thomas
America/Yellowknife=America/Edmonton
Antarctica/South_Pole=Antarctica/McMurdo
Asia/Ashkhabad=Asia/Ashgabat
Asia/Calcutta=Asia/Kolkata
Asia/Choibalsan=Asia/Ulaanbaatar
Asia/Chongqing=Asia/Shanghai
Asia/Chungking=Asia/Shanghai
Asia/Dacca=Asia/Dhaka
Asia/Harbin=Asia/Shanghai
Asia/Istanbul=Europe/Istanbul
Asia/Kashgar=Asia/Urumqi
Asia/Katmandu=Asia/Kathmandu
Asia/Macao=Asia/Macau
Asia/Rangoon=Asia/Yangon
Asia/Saigon=Asia/Ho_Chi_Minh
Asia/Tel_Aviv=Asia/Jerusalem
Asia/Thimbu=Asia/Thimphu
Asia/Ujung_Pandang=Asia/Makassar
Asia/Ulan_Bator=Asia/Ulaanbaatar
Atlantic/Faeroe=Atlantic/Faroe
Atlantic/Jan_Mayen=Europe/Oslo
Australia/ACT=Australia/Sydney
Australia/Canberra=Australia/Sydney
Australia/Currie=Australia/Hobart
Australia/LHI=Australia/Lord_Howe
Australia/NSW=Australia/Sydney
Australia/North=Australia/Darwin
Australia/Queensland=Australia/Brisbane
Australia/South=Australia/Adelaide
Australia/Tasmania=Australia/Hobart
Australia/Victoria=Australia/Melbourne
Australia/West=Australia/Perth
Australia/Yancowinna=Australia/Broken_Hill
Brazil/Acre=America/Rio_Branco
Brazil/DeNoronha=America/Noronha
Brazil/East=America/Sao_Paulo
Brazil/West=America/Manaus
CET=Europe/Brussels
CST6CDT=America/Chicago
Canada/Atlantic=America/Halifax
Canada/Central=America/Winnipeg
Canada/Eastern=America/Toronto
Canada/Mountain=America/Edmonton
Canada/Newfoundland=America/St_Johns
Canada/Pacific=America/Vancouver
Canada/Saskatchewan=America/Regina
Canada/Yukon=America/Whitehorse
Chile/Continental=America/Santiago
Chile/EasterIsland=Pacific/Easter
Cuba=America/Havana
EET=Europe/Athens
EST=America/Panama
EST5EDT=America/New_York
Egypt=Africa/Cairo
Eire=Europe/Dublin
Europe/Belfast=Europe/London
Europe/Kiev=Europe/Kyiv
Europe/Nicosia=Asia/Nicosia
Europe/Tiraspol=Europe/Chisinau
Europe/Uzhgorod=Europe/Kyiv
Europe/Zaporozhye=Europe/Kyiv
GB=Europe/London
GB-Eire=Europe/London
HST=Pacific/Honolulu
Hongkong=Asia/Hong_Kong
Iceland=Atlantic/Reykjavik
Iran=Asia/Tehran
Israel=Asia/Jerusalem
Jamaica=America/Jamaica
Japan=Asia/Tokyo
Kwajalein=Pacific/Kwajalein
Libya=Africa/Tripoli
MET=Europe/Brussels
MST=America/Phoenix
MST7MDT=America/Denver
Mexico/BajaNorte=America/Tijuana
Mexico/BajaSur=America/Mazatlan
Mexico/General=America/Mexico_City
NZ=Pacific/Auckland
NZ-CHAT=Pacific/Chatham
Navajo=America/Denver
PRC=Asia/Shanghai
PST8PDT=America/Los_Angeles
Pacific/Enderbury=Pacific/Kanton
Pacific/Johnston=Pacific/Honolulu
Pacific/Ponape=Pacific/Pohnpei
Pacific/Samoa=Pacific/Pago_Pago
Pacific/Truk=Pacific/Chuuk
Pacific/Yap=Pacific/Chuuk
Poland=Europe/Warsaw
Portugal=Europe/Lisbon
ROC=Asia/Taipei
ROK=Asia/Seoul
Singapore=Asia/Singapore
Turkey=Europe/Istanbul
US/Alaska=America/Anchorage
US/Aleutian=America/Adak
US/Arizona=America/Phoenix
US/Central=America/Chicago
US/East-Indiana=America/Indiana/Indianapolis
US/Eastern=America/New_York
US/Hawaii=Pacific/Honolulu
US/Indiana-Starke=America/Indiana/Knox
US/Michigan=America/Detroit
US/Mountain=America/Denver
US/Pacific=America/Los_Angeles
US/Samoa=Pacific/Pago_Pago
W-SU=Europe/Moscow
WET=Europe/Lisbon`;
Object.defineProperty(__exports, "ZONES", { enumerable: true, get: () => ZONES });
Object.defineProperty(__exports, "ALIASES", { enumerable: true, get: () => ALIASES });
  });
  __def("src/core/model.js", function (__exports, __req) {
const { COUNTRIES } = __req("src/data/countries.js");
const { DIASPORA } = __req("src/data/diaspora.js");
const { LANGUAGES } = __req("src/data/languages.js");
const { ZONES, ALIASES } = __req("src/data/timezones.js");
const EPS = 1e-6;
const ZONE_MAP = new Map();
for (const line of ZONES.split('\n')) {
const [name, spec] = line.split(' ');
if (!name || !spec) continue;
ZONE_MAP.set(
name,
spec.split(',').map((part) => {
const [cc, w] = part.split(':');
return { cc, w: w === undefined ? 1 : Number(w) };
}),
);
}
for (const line of ALIASES.split('\n')) {
const [alias, target] = line.split('=');
if (alias && target && ZONE_MAP.has(target) && !ZONE_MAP.has(alias)) ZONE_MAP.set(alias, ZONE_MAP.get(target));
}
const ZONE_COUNT = ZONE_MAP.size;
const SPOOFED_ZONES = /^(UTC|Etc\/UTC|Etc\/GMT|GMT|Etc\/Universal|Universal|Zulu|Etc\/Zulu|Etc\/UCT|UCT|Etc\/Greenwich|Greenwich)$/;
function zoneCountries(tz) {
if (!tz) return null;
return ZONE_MAP.get(tz) || null;
}
function isNeutralZone(tz) {
return !tz || SPOOFED_ZONES.test(tz) || /^Etc\/GMT[+-]\d+$/.test(tz);
}
function zoneWeight(tz, cc) {
const list = ZONE_MAP.get(tz);
if (!list) return 0;
for (const z of list) if (z.cc === cc) return z.w;
return 0;
}
function allZones() {
return [...ZONE_MAP.keys()].filter((z) => !/^(Etc|SystemV|US|Canada|Mexico|Brazil|Chile)\//.test(z) && z.includes('/'));
}
function country(cc) {
return COUNTRIES[cc] || null;
}
function firstShare(cc, key) {
const c = COUNTRIES[cc];
if (!c) return 0;
const l = c.langs[key];
return l ? l.first : 0;
}
function listedShare(cc, key) {
const c = COUNTRIES[cc];
if (!c) return 0;
const l = c.langs[key];
return l ? l.listed : 0;
}
function outsiderRate(key) {
const info = LANGUAGES[key];
if (!info) return 0.0005;
if (key === 'en') return 0.6;
return Math.max(info.outsider, 0.00002);
}
function laterShare(cc, key) {
const c = COUNTRIES[cc];
const base = outsiderRate(key);
if (!c) return base;
const l = c.langs[key];
if (!l) return base;
const p = (l.listed - l.first) / Math.max(1e-3, 1 - l.first);
return Math.max(base, Math.min(0.97, p));
}
const NON_LATIN = new Set(['Cyrl', 'Grek', 'Arab', 'Hebr', 'Geor', 'Armn', 'Deva', 'Beng', 'Thai', 'Laoo', 'Khmr', 'Mymr', 'Kore', 'Jpan', 'Hans', 'Hant', 'Ethi', 'Taml', 'Telu', 'Knda', 'Mlym', 'Gujr', 'Guru', 'Orya', 'Sinh', 'Tibt', 'Thaa', 'Tfng']);
function layoutShare(cc, key) {
const c = COUNTRIES[cc];
const info = LANGUAGES[key];
const outsider = Math.max(0.0005, outsiderRate(key) * 0.6);
if (!c) return outsider;
if (c.layouts[key] !== undefined) return Math.max(outsider, c.layouts[key]);
const l = c.langs[key];
if (!l) return outsider;
const factor = info && NON_LATIN.has(info.script) ? 1.15 : 0.9;
return Math.max(outsider, Math.min(0.98, l.listed * factor));
}
function majorLanguages(cc, min = 0.05) {
const c = COUNTRIES[cc];
if (!c) return [];
return Object.entries(c.langs)
.filter(([, v]) => v.first >= min || v.listed >= min * 4)
.sort((a, b) => b[1].first - a[1].first)
.map(([k]) => k);
}
function identityShare(cc, key) {
const c = COUNTRIES[cc];
if (!c || key === 'en' && !c.anglophone) return 0;
let total = 0;
for (const [k, v] of Object.entries(c.langs)) if (k !== 'en' || c.anglophone) total += v.first;
const own = c.langs[key];
if (!own || !total) return 0;
let share = own.first / total;
if (key === c.identity) share = Math.max(share, 0.6); // titular language: people identify with it even if they type Russian
return Math.min(1, share);
}
const TRAVEL = 0.01;
let BASE_HYPOTHESES = null;
function buildBase() {
const list = [];
for (const [cc, c] of Object.entries(COUNTRIES)) {
if (!c.users) continue;
const abroad = DIASPORA[cc] || {};
let abroadTotal = 0;
for (const v of Object.values(abroad)) abroadTotal += v / 1000;
const community = c.users + abroadTotal; // millions
const stay = (c.users / community) * (1 - TRAVEL);
list.push({ h: cc, l: cc, prior: community * stay });
for (const [dest, k] of Object.entries(abroad)) {
if (!COUNTRIES[dest]) continue;
list.push({ h: cc, l: dest, prior: community * (k / 1000 / community) * (1 - TRAVEL) });
}
list.push({ h: cc, l: '*', prior: community * TRAVEL });
}
return list;
}
function hypotheses(audience) {
if (!BASE_HYPOTHESES) BASE_HYPOTHESES = buildBase();
if (!audience || audience === 'global') return BASE_HYPOTHESES;
return BASE_HYPOTHESES.map((x) => {
const w = audience[x.h] ?? audience['*'] ?? 1;
return w === 1 ? x : { ...x, prior: x.prior * w };
});
}
Object.defineProperty(__exports, "zoneCountries", { enumerable: true, get: () => zoneCountries });
Object.defineProperty(__exports, "isNeutralZone", { enumerable: true, get: () => isNeutralZone });
Object.defineProperty(__exports, "zoneWeight", { enumerable: true, get: () => zoneWeight });
Object.defineProperty(__exports, "allZones", { enumerable: true, get: () => allZones });
Object.defineProperty(__exports, "country", { enumerable: true, get: () => country });
Object.defineProperty(__exports, "firstShare", { enumerable: true, get: () => firstShare });
Object.defineProperty(__exports, "listedShare", { enumerable: true, get: () => listedShare });
Object.defineProperty(__exports, "outsiderRate", { enumerable: true, get: () => outsiderRate });
Object.defineProperty(__exports, "laterShare", { enumerable: true, get: () => laterShare });
Object.defineProperty(__exports, "layoutShare", { enumerable: true, get: () => layoutShare });
Object.defineProperty(__exports, "majorLanguages", { enumerable: true, get: () => majorLanguages });
Object.defineProperty(__exports, "identityShare", { enumerable: true, get: () => identityShare });
Object.defineProperty(__exports, "hypotheses", { enumerable: true, get: () => hypotheses });
Object.defineProperty(__exports, "EPS", { enumerable: true, get: () => EPS });
Object.defineProperty(__exports, "ZONE_COUNT", { enumerable: true, get: () => ZONE_COUNT });
  });
  __def("src/core/match.js", function (__exports, __req) {
const { parseTag } = __req("src/core/bcp47.js");
const { LANGUAGES, VARIANT_SIMILARITY, endonym, englishName } = __req("src/data/languages.js");
const { SENSITIVE } = __req("src/data/hints.js");
const M = __req("src/core/model.js");
const LATAM = new Set(['MX', 'GT', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'US', '419']);
function preferredRegion(key, ctx, origins) {
const entry = ctx.langs.find((e) => e.key === key);
if (entry && entry.regions.length) return entry.regions[0];
const lay = ctx.layouts.find((o) => o.region && o.keys.includes(key));
if (lay) return lay.region;
for (const o of origins) {
if (o.p < 0.05) break;
if (M.firstShare(o.country, key) >= 0.2) return o.country;
}
return null;
}
const DECLARED_TOP = 0.9;
const DECLARED_STEP = 0.05;
const DECLARED_FLOOR = 0.6;
const KEYBOARD_COMFORT = 0.6;
function declaredComfort(ctx) {
const out = new Map();
const seen = new Set();
(ctx.langs || []).forEach((e, i) => {
const padding = seen.has(e.lang) && !(e.regions && e.regions.length);
seen.add(e.lang);
if (!padding && !out.has(e.key)) out.set(e.key, { q: Math.max(DECLARED_FLOOR, DECLARED_TOP - DECLARED_STEP * i), browser: true });
});
for (const o of ctx.layouts || []) for (const k of o.keys || []) if (!out.has(k)) out.set(k, { q: KEYBOARD_COMFORT, browser: false });
return out;
}
function quality(key, region, s, topOrigin, declared) {
if (s.key === key) {
let q = 1;
if (s.region && region && s.region !== region) {
const bothLatam = LATAM.has(s.region) && LATAM.has(region) && s.lang === 'es';
q = bothLatam ? 0.99 : VARIANT_SIMILARITY[s.lang] ?? 0.95;
} else if (s.region && !region) {
q = 0.985;
}
return q;
}
const info = LANGUAGES[key];
const fb = (info && info.fallbacks[s.key]) || 0;
const d = declared.get(s.key);
const base = Math.max(fb, d ? d.q : 0);
if (!base) return 0;
if (d && d.browser) return base;
const sens = topOrigin && SENSITIVE[topOrigin] && SENSITIVE[topOrigin][s.key];
return base * (sens ? sens.other : 1);
}
function resolveSupported(prefs, ctx, origins, options = {}) {
const topOrigin = origins[0] && origins[0].p >= 0.5 ? origins[0].country : null;
const supportedRaw = options.supported && options.supported.length ? options.supported : null;
if (!supportedRaw) {
const candidates = Object.entries(prefs)
.sort((a, b) => b[1] - a[1])
.slice(0, 12)
.map(([key, p]) => {
const region = preferredRegion(key, ctx, origins);
const tag = key.startsWith('zh-') ? key : region && /^(pt|es|en|fr|de|zh)$/.test(key) ? `${key}-${region}` : key;
return { tag, key, p, quality: 1, label: endonym(tag, key), english: englishName(tag, key) };
});
return { candidates, satisfaction: 1 };
}
const supported = supportedRaw
.map((input) => {
const p = parseTag(input);
return p ? { ...p, input } : null;
})
.filter(Boolean);
const alloc = new Map(supported.map((s) => [s.input, 0]));
const qual = new Map(supported.map((s) => [s.input, 0]));
const declared = declaredComfort(ctx);
const none = new Map();
let orphan = 0;
let satisfaction = 0;
for (const [key, p] of Object.entries(prefs)) {
const region = preferredRegion(key, ctx, origins);
const missing = !supported.some((s) => s.key === key);
const qs = supported.map((s) => quality(key, region, s, topOrigin, missing ? declared : none));
const best = Math.max(0, ...qs);
if (best < 0.3) {
orphan += p;
continue;
}
satisfaction += p * best;
const kept = p * best;
orphan += p - kept;
let sum = 0;
const ws = qs.map((q) => (q >= 0.3 ? Math.pow(q, 8) : 0));
for (const w of ws) sum += w;
supported.forEach((s, i) => {
if (!ws[i]) return;
alloc.set(s.input, alloc.get(s.input) + (kept * ws[i]) / sum);
qual.set(s.input, Math.max(qual.get(s.input), qs[i]));
});
}
let total = 0;
for (const v of alloc.values()) total += v;
if (orphan > 0) {
if (total > 0) {
for (const [k, v] of alloc) alloc.set(k, v + (orphan * v) / total);
} else {
const fallback = supported.find((s) => s.input === options.default) || supported.find((s) => s.key === 'en') || supported[0];
alloc.set(fallback.input, alloc.get(fallback.input) + orphan);
}
}
let norm = 0;
for (const v of alloc.values()) norm += v;
const candidates = supported
.map((s) => ({
tag: s.input,
key: s.key,
p: norm ? alloc.get(s.input) / norm : 0,
quality: qual.get(s.input),
label: endonym(s.tag, s.key),
english: englishName(s.tag, s.key),
}))
.sort((a, b) => b.p - a.p);
return { candidates, satisfaction };
}
Object.defineProperty(__exports, "resolveSupported", { enumerable: true, get: () => resolveSupported });
  });
  __def("src/data/prompt-i18n.js", function (__exports, __req) {
const PROMPT_STRINGS = {
en: { t: 'Choose your language', s: 'Pick whichever feels more comfortable', r: 'Remember my choice', o: 'Other languages', c: 'Continue' },
uk: { t: 'Оберіть мову', s: 'Виберіть ту, якою вам зручніше', r: "Запам'ятати мій вибір", o: 'Інші мови', c: 'Продовжити' },
ru: { t: 'Выберите язык', s: 'Выберите тот, на котором вам удобнее', r: 'Запомнить мой выбор', o: 'Другие языки', c: 'Продолжить' },
be: { t: 'Выберыце мову', s: 'Абярыце тую, якой вам зручней', r: 'Запомніць мой выбар', o: 'Іншыя мовы', c: 'Працягнуць' },
pl: { t: 'Wybierz język', s: 'Wybierz ten, który jest dla Ciebie wygodniejszy', r: 'Zapamiętaj mój wybór', o: 'Inne języki', c: 'Dalej' },
cs: { t: 'Vyberte jazyk', s: 'Zvolte ten, který vám vyhovuje víc', r: 'Zapamatovat si moji volbu', o: 'Další jazyky', c: 'Pokračovat' },
sk: { t: 'Vyberte si jazyk', s: 'Zvoľte ten, ktorý vám viac vyhovuje', r: 'Zapamätať si moju voľbu', o: 'Ďalšie jazyky', c: 'Pokračovať' },
de: { t: 'Sprache wählen', s: 'Wählen Sie die Sprache, die Ihnen angenehmer ist', r: 'Meine Auswahl merken', o: 'Weitere Sprachen', c: 'Weiter' },
fr: { t: 'Choisissez votre langue', s: 'Choisissez celle qui vous convient le mieux', r: 'Mémoriser mon choix', o: 'Autres langues', c: 'Continuer' },
es: { t: 'Elige tu idioma', s: 'Elige el que te resulte más cómodo', r: 'Recordar mi elección', o: 'Otros idiomas', c: 'Continuar' },
it: { t: 'Scegli la lingua', s: 'Scegli quella che preferisci', r: 'Ricorda la mia scelta', o: 'Altre lingue', c: 'Continua' },
pt: { t: 'Escolha o idioma', s: 'Escolha o que for mais confortável para você', r: 'Lembrar minha escolha', o: 'Outros idiomas', c: 'Continuar' },
'pt-PT': { t: 'Escolha a língua', s: 'Escolha a que lhe for mais confortável', r: 'Lembrar a minha escolha', o: 'Outras línguas', c: 'Continuar' },
nl: { t: 'Kies je taal', s: 'Kies de taal die voor jou het prettigst is', r: 'Onthoud mijn keuze', o: 'Andere talen', c: 'Doorgaan' },
hu: { t: 'Válassz nyelvet', s: 'Válaszd azt, amelyik kényelmesebb', r: 'Emlékezz a választásomra', o: 'További nyelvek', c: 'Tovább' },
ro: { t: 'Alege limba', s: 'Alege-o pe cea care îți este mai comodă', r: 'Ține minte alegerea mea', o: 'Alte limbi', c: 'Continuă' },
bg: { t: 'Изберете език', s: 'Изберете този, който ви е по-удобен', r: 'Запомни избора ми', o: 'Други езици', c: 'Продължи' },
sr: { t: 'Изаберите језик', s: 'Изаберите онај који вам више одговара', r: 'Запамти мој избор', o: 'Други језици', c: 'Настави' },
'sr-Latn': { t: 'Izaberite jezik', s: 'Izaberite onaj koji vam više odgovara', r: 'Zapamti moj izbor', o: 'Drugi jezici', c: 'Nastavi' },
hr: { t: 'Odaberite jezik', s: 'Odaberite onaj koji vam više odgovara', r: 'Zapamti moj odabir', o: 'Ostali jezici', c: 'Nastavi' },
bs: { t: 'Odaberite jezik', s: 'Odaberite onaj koji vam više odgovara', r: 'Zapamti moj izbor', o: 'Drugi jezici', c: 'Nastavi' },
cnr: { t: 'Izaberite jezik', s: 'Izaberite onaj koji vam više odgovara', r: 'Zapamti moj izbor', o: 'Drugi jezici', c: 'Nastavi' },
sl: { t: 'Izberite jezik', s: 'Izberite tistega, ki vam bolj ustreza', r: 'Zapomni si mojo izbiro', o: 'Drugi jeziki', c: 'Nadaljuj' },
mk: { t: 'Изберете јазик', s: 'Изберете го оној што ви е поудобен', r: 'Запомни го мојот избор', o: 'Други јазици', c: 'Продолжи' },
sq: { t: 'Zgjidhni gjuhën', s: 'Zgjidhni atë që ju përshtatet më shumë', r: 'Mbaj mend zgjedhjen time', o: 'Gjuhë të tjera', c: 'Vazhdo' },
el: { t: 'Επιλέξτε γλώσσα', s: 'Επιλέξτε αυτή που σας βολεύει περισσότερο', r: 'Να θυμάσαι την επιλογή μου', o: 'Άλλες γλώσσες', c: 'Συνέχεια' },
tr: { t: 'Dilinizi seçin', s: 'Size hangisi daha rahat geliyorsa onu seçin', r: 'Seçimimi hatırla', o: 'Diğer diller', c: 'Devam et' },
az: { t: 'Dili seçin', s: 'Sizin üçün daha rahat olanı seçin', r: 'Seçimimi yadda saxla', o: 'Digər dillər', c: 'Davam et' },
lt: { t: 'Pasirinkite kalbą', s: 'Pasirinkite tą, kuri jums patogesnė', r: 'Įsiminti mano pasirinkimą', o: 'Kitos kalbos', c: 'Tęsti' },
lv: { t: 'Izvēlieties valodu', s: 'Izvēlieties to, kas jums ir ērtāka', r: 'Atcerēties manu izvēli', o: 'Citas valodas', c: 'Turpināt' },
et: { t: 'Valige keel', s: 'Valige see, mis on teile mugavam', r: 'Jäta minu valik meelde', o: 'Teised keeled', c: 'Jätka' },
fi: { t: 'Valitse kieli', s: 'Valitse se, joka tuntuu sinusta mukavimmalta', r: 'Muista valintani', o: 'Muut kielet', c: 'Jatka' },
sv: { t: 'Välj språk', s: 'Välj det som känns bekvämast för dig', r: 'Kom ihåg mitt val', o: 'Andra språk', c: 'Fortsätt' },
nb: { t: 'Velg språk', s: 'Velg det som passer deg best', r: 'Husk valget mitt', o: 'Andre språk', c: 'Fortsett' },
nn: { t: 'Vel språk', s: 'Vel det som passar deg best', r: 'Hugs valet mitt', o: 'Andre språk', c: 'Hald fram' },
da: { t: 'Vælg sprog', s: 'Vælg det, der passer dig bedst', r: 'Husk mit valg', o: 'Andre sprog', c: 'Fortsæt' },
is: { t: 'Veldu tungumál', s: 'Veldu það sem hentar þér best', r: 'Muna valið mitt', o: 'Önnur tungumál', c: 'Halda áfram' },
kk: { t: 'Тілді таңдаңыз', s: 'Өзіңізге ыңғайлысын таңдаңыз', r: 'Таңдауымды есте сақтау', o: 'Басқа тілдер', c: 'Жалғастыру' },
ky: { t: 'Тилди тандаңыз', s: 'Өзүңүзгө ыңгайлуусун тандаңыз', r: 'Тандоомду эстеп калуу', o: 'Башка тилдер', c: 'Улантуу' },
uz: { t: 'Tilni tanlang', s: 'O‘zingizga qulayini tanlang', r: 'Tanlovimni eslab qolish', o: 'Boshqa tillar', c: 'Davom etish' },
tg: { t: 'Забонро интихоб кунед', s: 'Забонеро интихоб кунед, ки барои шумо қулайтар аст', r: 'Интихоби маро дар хотир нигоҳ доред', o: 'Забонҳои дигар', c: 'Идома' },
tk: { t: 'Dili saýlaň', s: 'Özüňize amatlysyny saýlaň', r: 'Saýlawymy ýatda sakla', o: 'Beýleki diller', c: 'Dowam et' },
ka: { t: 'აირჩიეთ ენა', s: 'აირჩიეთ ის, რომელიც თქვენთვის უფრო მოსახერხებელია', r: 'ჩემი არჩევანის დამახსოვრება', o: 'სხვა ენები', c: 'გაგრძელება' },
hy: { t: 'Ընտրեք լեզուն', s: 'Ընտրեք այն, որն ավելի հարմար է ձեզ համար', r: 'Հիշել իմ ընտրությունը', o: 'Այլ լեզուներ', c: 'Շարունակել' },
mn: { t: 'Хэлээ сонгоно уу', s: 'Танд илүү тохиромжтойг нь сонгоно уу', r: 'Миний сонголтыг санах', o: 'Бусад хэл', c: 'Үргэлжлүүлэх' },
he: { t: 'בחרו שפה', s: 'בחרו את השפה הנוחה לכם', r: 'זכור את הבחירה שלי', o: 'שפות נוספות', c: 'המשך' },
ar: { t: 'اختر لغتك', s: 'اختر اللغة الأنسب لك', r: 'تذكّر اختياري', o: 'لغات أخرى', c: 'متابعة' },
fa: { t: 'زبان را انتخاب کنید', s: 'زبانی را انتخاب کنید که برایتان راحت‌تر است', r: 'انتخاب من را به خاطر بسپار', o: 'زبان‌های دیگر', c: 'ادامه' },
ur: { t: 'زبان منتخب کریں', s: 'وہ زبان منتخب کریں جو آپ کے لیے زیادہ آسان ہو', r: 'میرا انتخاب یاد رکھیں', o: 'دیگر زبانیں', c: 'جاری رکھیں' },
hi: { t: 'भाषा चुनें', s: 'वह भाषा चुनें जो आपके लिए ज़्यादा सुविधाजनक हो', r: 'मेरी पसंद याद रखें', o: 'अन्य भाषाएँ', c: 'जारी रखें' },
bn: { t: 'ভাষা বেছে নিন', s: 'যেটি আপনার জন্য বেশি সুবিধাজনক, সেটি বেছে নিন', r: 'আমার পছন্দ মনে রাখুন', o: 'অন্যান্য ভাষা', c: 'চালিয়ে যান' },
ta: { t: 'மொழியைத் தேர்ந்தெடுக்கவும்', s: 'உங்களுக்கு வசதியானதைத் தேர்ந்தெடுக்கவும்', r: 'என் தேர்வை நினைவில் கொள்', o: 'பிற மொழிகள்', c: 'தொடரவும்' },
'zh-Hans': { t: '选择语言', s: '选择您用起来更顺手的语言', r: '记住我的选择', o: '其他语言', c: '继续' },
'zh-Hant': { t: '選擇語言', s: '選擇您用起來更順手的語言', r: '記住我的選擇', o: '其他語言', c: '繼續' },
ja: { t: '言語を選択', s: '使いやすい言語を選んでください', r: '選択を記憶する', o: 'その他の言語', c: '続ける' },
ko: { t: '언어 선택', s: '더 편한 언어를 선택하세요', r: '내 선택 기억하기', o: '다른 언어', c: '계속' },
vi: { t: 'Chọn ngôn ngữ', s: 'Hãy chọn ngôn ngữ bạn thấy thoải mái hơn', r: 'Ghi nhớ lựa chọn của tôi', o: 'Ngôn ngữ khác', c: 'Tiếp tục' },
th: { t: 'เลือกภาษา', s: 'เลือกภาษาที่คุณสะดวกกว่า', r: 'จดจำตัวเลือกของฉัน', o: 'ภาษาอื่น ๆ', c: 'ดำเนินการต่อ' },
id: { t: 'Pilih bahasa', s: 'Pilih yang paling nyaman untuk Anda', r: 'Ingat pilihan saya', o: 'Bahasa lain', c: 'Lanjutkan' },
ms: { t: 'Pilih bahasa', s: 'Pilih yang paling selesa untuk anda', r: 'Ingat pilihan saya', o: 'Bahasa lain', c: 'Teruskan' },
fil: { t: 'Pumili ng wika', s: 'Piliin ang mas komportable para sa iyo', r: 'Tandaan ang pinili ko', o: 'Ibang wika', c: 'Magpatuloy' },
sw: { t: 'Chagua lugha', s: 'Chagua ile inayokufaa zaidi', r: 'Kumbuka chaguo langu', o: 'Lugha nyingine', c: 'Endelea' },
am: { t: 'ቋንቋ ይምረጡ', s: 'ለእርስዎ የሚመችዎትን ይምረጡ', r: 'ምርጫዬን አስታውስ', o: 'ሌሎች ቋንቋዎች', c: 'ቀጥል' },
ca: { t: "Tria l'idioma", s: 'Tria el que et resulti més còmode', r: 'Recorda la meva elecció', o: 'Altres idiomes', c: 'Continua' },
eu: { t: 'Aukeratu hizkuntza', s: 'Aukeratu erosoena zaizuna', r: 'Gogoratu nire aukera', o: 'Beste hizkuntza batzuk', c: 'Jarraitu' },
gl: { t: 'Escolle o idioma', s: 'Escolle o que che resulte máis cómodo', r: 'Lembrar a miña escolla', o: 'Outros idiomas', c: 'Continuar' },
af: { t: 'Kies jou taal', s: 'Kies die een wat vir jou die gemaklikste is', r: 'Onthou my keuse', o: 'Ander tale', c: 'Gaan voort' },
};
function promptStrings(tag, key) {
return PROMPT_STRINGS[tag] || PROMPT_STRINGS[key] || PROMPT_STRINGS[(key || '').split('-')[0]] || PROMPT_STRINGS.en;
}
Object.defineProperty(__exports, "promptStrings", { enumerable: true, get: () => promptStrings });
Object.defineProperty(__exports, "PROMPT_STRINGS", { enumerable: true, get: () => PROMPT_STRINGS });
  });
  __def("src/core/policy.js", function (__exports, __req) {
const { parseTag } = __req("src/core/bcp47.js");
const { COUNTRIES } = __req("src/data/countries.js");
const { isRtl } = __req("src/data/languages.js");
const { promptStrings } = __req("src/data/prompt-i18n.js");
const DEFAULT_POLICY = {
autoThreshold: 0.8, // above this we switch silently
minAlternative: 0.08, // an option below this is not worth a button
maxOptions: 2, // "pick one of two" beats a wall of flags
suggestThreshold: 0.85, // when the URL forces a language, nudge only if we are this sure
identityOption: true, // make room for the community's own language when it is plausible
};
function findSupported(cands, lang) {
if (!lang) return null;
const want = parseTag(lang);
if (!want) return null;
return cands.find((c) => c.tag === lang) || cands.find((c) => parseTag(c.tag)?.tag === want.tag) || cands.find((c) => c.key === want.key) || null;
}
function buildPrompt(options) {
if (!options.length) return null;
const lead = options[0];
const strings = promptStrings(lead.tag, lead.key);
return {
lang: lead.tag,
dir: isRtl(lead.key) ? 'rtl' : 'ltr',
title: strings.t,
subtitle: strings.s,
remember: strings.r,
other: strings.o,
continue: strings.c,
options: options.map((o) => ({ tag: o.tag, key: o.key, label: o.label, english: o.english, p: o.p, dir: isRtl(o.key) ? 'rtl' : 'ltr' })),
};
}
function decide(resolved, ctx, origins, options = {}) {
const opts = { ...DEFAULT_POLICY, ...(options.policy || {}) };
const cands = resolved.candidates;
const first = cands[0] || null;
let language = first ? first.tag : options.default || 'en';
let confidence = first ? first.p : 0;
let source = 'detected';
let ask = false;
let suggest = null;
const explicit = ctx.explicit ? findSupported(cands, ctx.explicit.lang) : null;
if (explicit) {
language = explicit.tag;
source = ctx.explicit.source || 'explicit';
confidence = 1;
if (first && first.tag !== explicit.tag && first.p >= opts.suggestThreshold && source === 'url') suggest = { tag: first.tag, label: first.label, p: first.p };
} else if (ctx.bot) {
language = options.default || language;
source = 'bot';
} else if (ctx.privacy.spoofed) {
ask = cands.length > 1; // Tor / resistFingerprinting: the evidence is fake on purpose, so ask
} else {
const second = cands[1];
ask = Boolean(second) && second.p >= opts.minAlternative && confidence < opts.autoThreshold;
}
let choices = ctx.privacy.spoofed && !explicit
? cands.slice(0, opts.maxOptions)
: cands.filter((c) => c.p >= opts.minAlternative || c === first).slice(0, opts.maxOptions);
let identityAdded = null;
if (ask && opts.identityOption && origins[0] && origins[0].p >= 0.6) {
const id = COUNTRIES[origins[0].country]?.identity;
const idCand = id && cands.find((c) => c.key === id);
if (idCand && !choices.includes(idCand) && idCand.p >= 0.02) {
choices = [...choices.slice(0, Math.max(1, opts.maxOptions - 1)), idCand];
identityAdded = idCand.tag;
}
}
if (choices.length < 2) ask = false;
return {
language,
confidence,
source,
ask,
suggest,
options: choices,
identityAdded,
prompt: ask ? { ...buildPrompt(choices), showAll: Boolean(ctx.privacy.spoofed) } : null,
};
}
Object.defineProperty(__exports, "buildPrompt", { enumerable: true, get: () => buildPrompt });
Object.defineProperty(__exports, "decide", { enumerable: true, get: () => decide });
Object.defineProperty(__exports, "DEFAULT_POLICY", { enumerable: true, get: () => DEFAULT_POLICY });
  });
  __def("src/core/explain.js", function (__exports, __req) {
const { COUNTRIES } = __req("src/data/countries.js");
const { SENSITIVE } = __req("src/data/hints.js");
const { endonym } = __req("src/data/languages.js");
const M = __req("src/core/model.js");
let regionNames = null;
function countryName(cc) {
if (!cc) return '';
if (cc === '*') return 'Elsewhere';
if (cc === 'XK') return 'Kosovo';
try {
regionNames = regionNames || new Intl.DisplayNames(['en'], { type: 'region' });
return regionNames.of(cc) || cc;
} catch {
return cc;
}
}
const FAMILY_LABEL = {
lang: (ctx) => `Browser languages ${ctx.rawLanguages.slice(0, 5).join(', ')}`,
region: (ctx) => `Regional tags ${ctx.langs.flatMap((e) => e.regions.map((r) => `${e.lang}-${r}`)).join(', ')}`,
kbd: (ctx) => `Keyboard: ${ctx.layouts.filter((o) => o.source !== 'layoutMap' && o.keys.length).map((o) => (o.source === 'typed' ? `typed ${o.label}` : o.label)).join(', ')}`,
layoutMap: (ctx) => `Physical layout map: ${ctx.layouts.filter((o) => o.source === 'layoutMap').map((o) => o.label).join(', ')}`,
tz: (ctx) => `Timezone ${ctx.tz}`,
ip: (ctx) => `IP in ${countryName(ctx.ip?.country)}${ctx.net ? ` (${ctx.net.type})` : ''}`,
app: (ctx) => [...ctx.apps.map((a) => a.label), ...ctx.referrerHints.map((r) => `referrer ${ctx.referrerHost}`)].join(', '),
ref: (ctx) => `Came from ${ctx.referrerHost}`,
intl: (ctx) => `Browser UI language ${ctx.intl?.tag}`,
};
const WHO = ['lang', 'kbd', 'layoutMap', 'region', 'app', 'ref', 'intl'];
function fmtFactor(x) {
if (x >= 1000) return '×1000+';
if (x >= 10) return `×${Math.round(x)}`;
return `×${x.toFixed(1)}`;
}
function logSumExp(values) {
let mx = -Infinity;
for (const v of values) if (v > mx) mx = v;
if (mx === -Infinity) return mx;
let s = 0;
for (const v of values) s += Math.exp(v - mx);
return mx + Math.log(s);
}
function communityLL(group, pick) {
let W = 0;
for (const s of group) W += s.w;
if (W <= 0) return -Infinity;
return logSumExp(group.map((s) => Math.log(Math.max(s.w / W, 1e-300)) + pick(s)));
}
const PICK = { tz: (s) => s.parts.tz, ip: (s) => s.ipAlone || 0 };
function whereVerdict(scored, pick) {
const vals = scored.map((s) => Math.log(Math.max(s.prior, 1e-12)) + pick(s));
const Z = logSumExp(vals);
const byL = {};
scored.forEach((s, i) => {
byL[s.l] = (byL[s.l] || 0) + Math.exp(vals[i] - Z);
});
return Object.entries(byL).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([country, p]) => ({ country, p }));
}
function compare(ctx, groups, h1, h2, min, families) {
const rows = [];
if (!h2 || !groups[h1] || !groups[h2]) return rows;
for (const f of families) {
const pick = PICK[f] || ((s) => s.parts[f]);
if (!groups[h1].some((s) => pick(s) !== 0) && !groups[h2].some((s) => pick(s) !== 0)) continue;
const d = communityLL(groups[h1], pick) - communityLL(groups[h2], pick);
if (!Number.isFinite(d) || Math.abs(d) < min) continue;
const fav = d > 0 ? h1 : h2;
const other = d > 0 ? h2 : h1;
rows.push({ kind: f, favors: fav, against: other, factor: Math.exp(Math.min(Math.abs(d), 50)), agrees: fav === h1, text: `${FAMILY_LABEL[f](ctx)} → ${countryName(fav)} ${fmtFactor(Math.exp(Math.abs(d)))} vs ${countryName(other)}` });
}
return rows.sort((a, b) => b.factor - a.factor);
}
function explain(ctx, scored, decision, preferences, network, origins = []) {
const out = [];
const A = scored[0];
if (!A) return out;
const h1 = origins[0]?.country || A.h;
const h2 = origins[1]?.country || scored.find((s) => s.h !== h1)?.h;
const groups = {};
for (const s of scored) (groups[s.h] = groups[s.h] || []).push(s);
out.push(...compare(ctx, groups, h1, h2, 0.25, [...WHO, 'tz', 'ip']));
const geo = ctx.ip && ctx.ip.country;
if (geo && geo !== h1 && geo !== h2 && groups[geo]) {
for (const r of compare(ctx, groups, h1, geo, 1, [...WHO, 'tz', 'ip'])) out.push({ ...r, geoip: true, text: `${r.text} (plain GeoIP would say ${countryName(geo)})` });
}
const anon = network && network.detected !== null && network.detected >= 0.5;
const where = [
['tz', PICK.tz, ctx.tzKnown],
['ip', PICK.ip, Boolean(geo) && !anon],
];
for (const [kind, pick, ok] of where) {
if (!ok) continue;
const [lead, runner] = whereVerdict(scored, pick);
if (!lead) continue;
const place = (c) => (c === '*' ? 'travelling' : countryName(c));
out.push({ kind, where: true, favors: lead.country, p: lead.p, text: `${FAMILY_LABEL[kind](ctx)} → physically in ${place(lead.country)} ${Math.round(lead.p * 100)}%${runner && runner.p >= 0.05 ? `, ${place(runner.country)} ${Math.round(runner.p * 100)}%` : ''}` });
}
if (geo && anon) out.push({ kind: 'ip', where: true, text: `IP ${countryName(geo)} is a ${network.type === 'tor' ? 'Tor exit' : 'datacenter'} — it says where the server is, not where you are` });
const D = ctx.langs.map((e) => e.key);
const home = COUNTRIES[A.h];
if (D[0] === 'en' && home && !home.anglophone) {
out.push({ kind: 'policy', text: 'English is listed first — on most non-English devices that is a factory default, so it counts for less' });
}
if (A.l !== A.h && A.l !== '*') {
for (const k of D) {
if (M.firstShare(A.l, k) >= 0.3 && M.firstShare(A.h, k) < 0.08 && k !== home?.identity) {
out.push({ kind: 'policy', text: `${endonym(k, k)} is the local language of ${countryName(A.l)} — readable, rarely the comfort zone, so it is discounted` });
}
}
}
const sens = SENSITIVE[A.h];
if (sens) {
const seen = new Set([...D, ...ctx.layouts.flatMap((o) => o.keys)]);
for (const k of Object.keys(sens)) {
if (!seen.has(k)) continue;
out.push({
kind: 'policy',
text: D[0] === k
? `${endonym(k, k)} is listed first, but for people from ${countryName(A.h)} it is a loaded choice — kept as an option, not forced`
: `${endonym(k, k)} is never auto-picked for people from ${countryName(A.h)} unless they put it first`,
});
}
}
if (decision.identityAdded) {
const c = decision.options.find((o) => o.tag === decision.identityAdded);
out.push({ kind: 'policy', text: `Added ${c ? c.label : decision.identityAdded} to the choices — it is the own language of the most likely community` });
}
if (ctx.privacy.spoofed) out.push({ kind: 'privacy', text: 'Privacy mode (Tor / resistFingerprinting): languages and timezone are spoofed, so we ask instead of guessing' });
if (ctx.singleLanguage && !ctx.privacy.spoofed && ctx.langs.length === 1) out.push({ kind: 'privacy', text: 'Only one browser language is exposed (Safari, Brave or a trimmed list) — missing languages prove nothing' });
if (ctx.bot) out.push({ kind: 'bot', text: 'Crawler or automation detected — serve the default language, never redirect' });
if (network) for (const r of network.reasons) out.push({ kind: 'network', text: r });
return out;
}
Object.defineProperty(__exports, "countryName", { enumerable: true, get: () => countryName });
Object.defineProperty(__exports, "explain", { enumerable: true, get: () => explain });
  });
  __def("src/core/engine.js", function (__exports, __req) {
const { collapseLanguages, parseTag } = __req("src/core/bcp47.js");
const { COUNTRIES } = __req("src/data/countries.js");
const { DEFAULT_REGION, DEFAULT_REGION_STRENGTH, POPULAR_ALT_REGIONS } = __req("src/data/languages.js");
const { APP_HINTS, REFERRER_HINTS, TLD_FIXUPS, SENSITIVE, CRAWLER_RE } = __req("src/data/hints.js");
const { VPN_EXITS, VPN_EXIT_FLOOR, SAME_COUNTRY_EXIT, STARLINK_POPS } = __req("src/data/networks.js");
const { classifyNetwork, MOBILE_REASON } = __req("src/providers/classify.js");
const M = __req("src/core/model.js");
const { resolveSupported } = __req("src/core/match.js");
const { decide } = __req("src/core/policy.js");
const { explain, countryName } = __req("src/core/explain.js");
const TYPE_WORD = { mobile: 'like a mobile carrier', residential: 'residential', datacenter: 'like a datacenter', vpn: 'like a VPN', tor: 'like Tor', relay: 'like a privacy relay', satellite: 'like a satellite link' };
const WEIGHTS = { lang: 1, region: 0.7, kbd: 0.85, layoutMap: 0.6, tz: 1, ip: 1, app: 0.7, ref: 0.5, intl: 0.5 };
const HOST_FIRST = 0.12; // migrant whose device/browser runs the host-country language
const HOST_ADD = 0.3; // migrant who added the host-country language to the list
const HOST_LAYOUT = 0.35; // migrant who installed the host-country keyboard
const ABSENCE = 0.6;
const U_COUNTRY = 1 / 200;
const U_ZONE = 1 / 400;
const TAU = 1.6;
const TZ_ALIGNED = 0.04; // VPN users who also set the clock to the exit country (anti-detect browsers, AI-service workarounds)
const ID_W = 1.0;
const UNLISTED = 0.35; // their community's language is missing from a list that shows several
const UNLISTED_SINGLE = 0.8; // ...from a list that shows only one: unknown, not absent
const ONLY_EN = 0.45; // nothing but English, at home: mostly the untouched device default
const LATAM = new Set(['MX', 'GT', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'US']);
const DISTINCT_LATIN = ['de', 'fr', 'cs', 'sk', 'hu', 'tr', 'es', 'pt', 'it', 'et', 'sv', 'fi', 'nb', 'da', 'is', 'lt', 'ro', 'hr', 'sl', 'bs', 'az'];
const log = Math.log;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
function normalizeLayouts(input) {
const out = [];
let complete = false;
for (const item of input || []) {
if (!item) continue;
if (typeof item === 'string') {
const p = parseTag(item);
if (!p) continue;
out.push({ keys: [p.key], region: p.region, source: 'installed', strength: 1, label: item });
complete = true;
continue;
}
if (item.us) {
out.push({ keys: [], us: true, source: item.source || 'layoutMap', strength: 1, label: item.label || 'US QWERTY' });
continue;
}
const keys = (item.keys || (item.lang ? [].concat(item.lang) : [])).map((k) => parseTag(k)?.key || k).filter(Boolean);
if (!keys.length && !item.trait) continue;
out.push({
keys,
region: item.region || null,
source: item.source || 'installed',
strength: item.strength ?? 1,
label: item.label || keys.join('/'),
trait: item.trait || null,
});
if ((item.source || 'installed') === 'installed') complete = true;
}
return { list: out, complete };
}
function tldCountry(host) {
if (!host) return null;
const parts = host.toLowerCase().split('.').filter(Boolean);
const tld = parts[parts.length - 1];
if (!tld || tld.length !== 2) return null;
if (tld in TLD_FIXUPS) return TLD_FIXUPS[tld];
const cc = tld.toUpperCase();
return COUNTRIES[cc] ? cc : null;
}
function normalizeSignals(signals = {}) {
const ua = signals.userAgent || '';
const browser = { ...(signals.browser || {}) };
const rawLangs = (signals.languages || []).filter(Boolean);
const langs = collapseLanguages(rawLangs);
const tz = signals.timezone || null;
const tzNeutral = M.isNeutralZone(tz);
const enOnly = langs.length > 0 && langs.every((l) => l.key === 'en') && langs[0].tags.every((t) => /^en(-US)?$/i.test(t));
const rfp = Boolean(browser.rfp) || (tzNeutral && tz !== null && enOnly);
const singleLanguage = Boolean(browser.singleLanguage || browser.brave || browser.safari || rfp || langs.length <= 1);
const layouts = normalizeLayouts(signals.layouts);
if (signals.layoutsComplete !== undefined) layouts.complete = Boolean(signals.layoutsComplete);
let ip = signals.ip ? { ...signals.ip } : null;
if (ip && ip.country) ip.country = String(ip.country).toUpperCase();
if (ip && (ip.country === 'T1' || ip.country === 'XX')) {
ip.flags = { ...(ip.flags || {}), tor: ip.country === 'T1' || (ip.flags || {}).tor };
ip.country = null;
}
const net = ip ? classifyNetwork(ip) : null;
if (ip && ip.type && net) {
const forced = {
residential: [0.03, 'residential'], business: [0.08, 'residential'], mobile: [0.04, 'mobile'],
datacenter: [0.9, 'datacenter'], hosting: [0.9, 'datacenter'], vpn: [0.95, 'vpn'], proxy: [0.9, 'datacenter'],
tor: [0.98, 'tor'], relay: [0.06, 'relay'], satellite: [0.05, 'satellite'],
}[ip.type];
if (forced) {
const was = net.type;
net.anonymized = forced[0];
net.type = forced[1];
net.satellite = ip.type === 'satellite' || net.satellite;
if (was !== net.type) {
net.reasons = net.reasons.filter((r) => r !== MOBILE_REASON);
net.reasons.unshift(`Connection type given as ${ip.type}${TYPE_WORD[was] ? ` (the network alone looks ${TYPE_WORD[was]})` : ''}`);
}
if (net.type === 'mobile' && !net.reasons.includes(MOBILE_REASON)) net.reasons.push(MOBILE_REASON);
}
}
let referrerHost = null;
if (signals.referrer) {
try {
referrerHost = new URL(signals.referrer).hostname;
} catch {
referrerHost = null;
}
}
const apps = APP_HINTS.filter((a) => a.re.test(ua));
const bot = Boolean(browser.webdriver) || CRAWLER_RE.test(ua) || Boolean(net && net.crawler);
const intl = signals.intlLocale ? parseTag(signals.intlLocale) : null;
return {
rawLanguages: rawLangs,
langs,
intl,
tz: tzNeutral ? null : tz,
rawTimezone: tz,
tzKnown: Boolean(tz && !tzNeutral && M.zoneCountries(tz)),
tzNeutral,
layouts: layouts.list,
layoutsComplete: layouts.complete,
ip,
net,
apps,
referrerHost,
referrerCountry: tldCountry(referrerHost),
referrerHints: referrerHost ? REFERRER_HINTS.filter((r) => r.re.test(referrerHost)) : [],
userAgent: ua,
singleLanguage,
privacy: {
mode: rfp ? 'rfp' : browser.brave ? 'brave' : browser.safari ? 'safari' : null,
spoofed: rfp,
},
bot,
explicit: signals.explicit && signals.explicit.lang ? signals.explicit : null,
};
}
function llLanguages(ctx, h, l) {
const D = ctx.langs;
if (!D.length) return 0;
const migrant = l !== h && l !== '*';
const k0 = D[0].key;
let p = M.firstShare(h, k0);
if (migrant) p = (1 - HOST_FIRST) * p + HOST_FIRST * M.firstShare(l, k0);
let ll = log(Math.max(p, M.outsiderRate(k0) * 0.04, 2e-5));
for (let i = 1; i < D.length; i++) {
const k = D[i].key;
let q = M.laterShare(h, k);
if (migrant) q = 1 - (1 - q) * (1 - HOST_ADD * M.listedShare(l, k));
ll += log(q);
}
if (!ctx.singleLanguage && D.length >= 2) {
const have = new Set(D.map((e) => e.key));
for (const k of M.majorLanguages(h, 0.15)) {
if (have.has(k)) continue;
ll += ABSENCE * log(1 - 0.9 * M.laterShare(h, k));
}
}
return ll;
}
function defaultRegionOf(entry) {
return DEFAULT_REGION[entry.key] || DEFAULT_REGION[entry.lang] || null;
}
function llRegions(ctx, h, l) {
let ll = 0;
for (const e of ctx.langs) {
for (const R of e.regions) {
let p = 0.003;
if (R === h || R === l) p += 0.35;
if (R === defaultRegionOf(e)) p += DEFAULT_REGION_STRENGTH[e.lang] ?? 0.6;
if ((POPULAR_ALT_REGIONS[e.lang] || []).includes(R)) p += 0.08;
if (R === '419' && (LATAM.has(h) || LATAM.has(l))) p += 0.35;
ll += log(p);
}
}
return ll;
}
function anyLayoutShare(cc, keys) {
let miss = 1;
for (const k of keys) miss *= 1 - M.layoutShare(cc, k);
return 1 - miss;
}
function llKeyboard(ctx, h, l) {
if (!ctx.layouts.length) return { kbd: 0, map: 0 };
const migrant = l !== h && l !== '*';
let kbd = 0;
let map = 0;
const seen = new Set();
for (const obs of ctx.layouts) {
if (obs.us) {
let best = 0;
for (const k of DISTINCT_LATIN) best = Math.max(best, M.firstShare(h, k) >= 0.3 ? M.layoutShare(h, k) : 0);
map += log(1 - 0.92 * best);
continue;
}
const keys = obs.keys.filter((k) => k !== 'en');
if (obs.region) {
const R = obs.region;
const hit = R === h || R === l || (R === '419' && (LATAM.has(h) || LATAM.has(l))) || (R === 'JP' && h === 'JP');
const f = log(hit ? 0.9 : 0.08);
if (obs.source === 'layoutMap') map += f;
else kbd += f * 0.8;
}
if (!keys.length) continue;
const id = keys.join('/');
if (seen.has(id)) continue;
seen.add(id);
let p = anyLayoutShare(h, keys);
if (migrant) p = 1 - (1 - p) * (1 - HOST_LAYOUT * anyLayoutShare(l, keys));
const s = clamp(obs.strength ?? 1, 0.05, 1);
const term = s * log(Math.max(p, 1e-5)) + (1 - s) * log(0.5);
if (obs.source === 'layoutMap') map += term;
else kbd += term;
}
if (ctx.layoutsComplete) {
const have = new Set(ctx.layouts.flatMap((o) => o.keys));
const c = COUNTRIES[h];
if (c) {
for (const k of new Set([...Object.keys(c.layouts), ...Object.keys(c.langs)])) {
if (k === 'en' || have.has(k)) continue;
const share = M.layoutShare(h, k);
if (share < 0.3) continue;
kbd += log(1 - 0.92 * share);
}
}
}
return { kbd, map };
}
function tzProb(ctx, h, l) {
const wh = M.zoneWeight(ctx.tz, h);
if (l === '*') return 0.94 * U_ZONE + 0.04 * wh + 0.02 * U_ZONE;
if (l === h) return 0.98 * wh + 0.02 * U_ZONE;
return 0.94 * M.zoneWeight(ctx.tz, l) + 0.04 * wh + 0.02 * U_ZONE;
}
function llTimezone(ctx, h, l) {
return ctx.tzKnown ? log(tzProb(ctx, h, l)) : 0;
}
function vpnShare(cc) {
if (cc === '*') return 0.15;
const c = COUNTRIES[cc];
return c ? c.vpn : 0.12;
}
function ipLikelihood(ctx, h, l) {
const ip = ctx.ip;
if (!ip || !ip.country) return { ll: 0, alone: 0, pdc: null, hint: 0 };
const c = ip.country;
const net = ctx.net || { type: 'unknown', anonymized: null };
const here = l === '*' ? null : l;
const atHere = here ? (c === here ? 1 : 0) : U_COUNTRY;
const atHome = c === h ? 1 : 0;
let pRes;
if (net.type === 'relay') pRes = 0.92 * atHere + 0.08 * U_COUNTRY;
else if (net.type === 'satellite' || net.satellite) pRes = 0.6 * atHere + 0.4 * (STARLINK_POPS.includes(c) ? 1 / STARLINK_POPS.length : U_COUNTRY);
else if (net.type === 'mobile') pRes = 0.82 * atHere + 0.15 * atHome + 0.03 * U_COUNTRY;
else pRes = 0.95 * atHere + 0.02 * atHome + 0.03 * U_COUNTRY;
const exit = VPN_EXITS[c] ?? VPN_EXIT_FLOOR;
const q = SAME_COUNTRY_EXIT[here] ?? SAME_COUNTRY_EXIT.default;
let pDc = net.type === 'tor' ? exit : q * atHere + (1 - q) * exit;
const prior = clamp(vpnShare(here || '*') * 0.85 + 0.03, 0.02, 0.9);
let obsRes = 1;
let obsDc = 1;
if (net.anonymized !== null && net.anonymized !== undefined) {
obsDc = net.anonymized;
obsRes = 1 - net.anonymized;
}
const tzRes = ctx.tzKnown ? tzProb(ctx, h, l) : 1;
const tzDc = ctx.tzKnown ? (1 - TZ_ALIGNED) * tzRes + TZ_ALIGNED * (0.98 * M.zoneWeight(ctx.tz, c) + 0.02 * U_ZONE) : 1;
const res = (1 - prior) * obsRes * pRes * tzRes;
const dc = prior * obsDc * pDc * tzDc;
const L = res + dc;
let hint = 0;
if (net.hint && net.anonymized >= 0.5) hint = 0.7 * log(net.hint.weights[h] ?? net.hint.base);
const alone = log(Math.max((1 - prior) * obsRes * pRes + prior * obsDc * pDc, 1e-300)) + hint;
return { ll: log(Math.max(L, 1e-300)) - log(tzRes) + hint, alone, pdc: dc / Math.max(L, 1e-300), hint };
}
function llApps(ctx, h) {
let ll = 0;
for (const a of ctx.apps) ll += log(a.weights[h] ?? a.base);
for (const r of ctx.referrerHints) ll += log(r.weights[h] ?? r.base);
return ll;
}
function llReferrer(ctx, h, l) {
const c = ctx.referrerCountry;
if (!c) return 0;
return log(0.5 * (c === h || c === l ? 1 : 0) + 0.5 * (1 / 150));
}
function llIntl(ctx, h, l) {
const intl = ctx.intl;
if (!intl || !ctx.langs.length) return 0;
if (ctx.langs.some((e) => e.key === intl.key)) return 0;
const migrant = l !== h && l !== '*';
let p = M.firstShare(h, intl.key);
if (migrant) p = (1 - HOST_FIRST) * p + HOST_FIRST * M.firstShare(l, intl.key);
return log(Math.max(p, M.outsiderRate(intl.key) * 0.04, 2e-5));
}
function scoreHypothesis(ctx, h, l, weights = WEIGHTS) {
const spoof = ctx.privacy.spoofed ? 0.15 : 1;
const k = llKeyboard(ctx, h, l);
const ip = ipLikelihood(ctx, h, l);
const parts = {
lang: weights.lang * spoof * llLanguages(ctx, h, l),
region: weights.region * spoof * llRegions(ctx, h, l),
kbd: weights.kbd * k.kbd,
layoutMap: weights.layoutMap * k.map,
tz: weights.tz * llTimezone(ctx, h, l),
ip: weights.ip * ip.ll,
app: weights.app * llApps(ctx, h),
ref: weights.ref * llReferrer(ctx, h, l),
intl: weights.intl * spoof * llIntl(ctx, h, l),
};
let total = 0;
for (const v of Object.values(parts)) total += v;
return { parts, total, pdc: ip.pdc, ipAlone: weights.ip * ip.alone };
}
function preferenceFor(ctx, h, l) {
const c = COUNTRIES[h];
if (!c) return { en: 1 };
const migrant = l !== h && l !== '*';
const host = migrant ? COUNTRIES[l] : null;
const D = ctx.langs.map((e) => e.key);
const typed = new Map();
const installed = new Set();
for (const o of ctx.layouts) {
if (o.us || o.keys.length !== 1) continue;
const k = o.keys[0];
if (k === 'en') continue;
if (o.source === 'typed') typed.set(k, Math.max(typed.get(k) || 0, o.strength ?? 1));
else if (o.source !== 'layoutMap' || (o.strength ?? 1) >= 0.8) installed.add(k);
}
const evidenced = (k) => D.includes(k) || typed.has(k) || installed.has(k);
const cands = new Set([...D, ...typed.keys(), ...installed, ...M.majorLanguages(h, 0.05), 'en']);
if (host) for (const k of M.majorLanguages(l, 0.3)) cands.add(k);
const scores = {};
for (const k of cands) {
let S = 0;
const r = D.indexOf(k);
if (r >= 0) {
let s = 1 / Math.pow(1 + r, 1.25);
if (k === 'en' && r === 0 && !c.anglophone) {
s *= 0.35 + 0.65 * c.eng; // en-US first is often just the device default
if (D.length === 1 && !(host && host.anglophone)) s *= ONLY_EN;
}
S += s;
}
let id = M.identityShare(h, k);
const isHostLang = host && M.firstShare(l, k) >= 0.3;
if (k !== 'en' && !isHostLang && (typed.has(k) || installed.has(k))) id = Math.max(id, 0.5);
if (id > 0) S += ID_W * id * (evidenced(k) ? 1 : D.length === 1 ? UNLISTED_SINGLE : UNLISTED);
if (typed.has(k)) S += 0.45 * typed.get(k);
else if (installed.has(k)) S += 0.3;
if (k === 'en') S += 0.15 * (c.anglophone ? 1 : c.eng);
const native = M.firstShare(h, k) >= 0.08 || k === c.identity || (k === 'en' && c.anglophone);
if (host && !native && M.firstShare(l, k) >= 0.3) {
const nativeDeclared = D.some((x) => x !== k && (M.firstShare(h, x) >= 0.08 || x === c.identity));
S *= r === 0 && !nativeDeclared ? 0.85 : 0.55; // host language: readable, rarely the comfort zone
}
if (host && host.anglophone && k === 'en') S += 0.12; // immersion
const sens = SENSITIVE[h] && SENSITIVE[h][k];
if (sens) S *= D[0] === k ? sens.first : sens.other;
if (S > 0) scores[k] = Math.pow(S, TAU);
}
let sum = 0;
for (const v of Object.values(scores)) sum += v;
for (const k of Object.keys(scores)) scores[k] /= sum || 1;
return scores;
}
function top(map, n = 8) {
return Object.entries(map)
.sort((a, b) => b[1] - a[1])
.slice(0, n);
}
function analyze(signals = {}, options = {}) {
const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
const ctx = normalizeSignals(signals);
const hyps = M.hypotheses(options.audience);
const scored = new Array(hyps.length);
let max = -Infinity;
for (let i = 0; i < hyps.length; i++) {
const hyp = hyps[i];
const s = scoreHypothesis(ctx, hyp.h, hyp.l, options.weights || WEIGHTS);
const total = log(Math.max(hyp.prior, 1e-9)) + s.total;
scored[i] = { ...hyp, ...s, total };
if (total > max) max = total;
}
let Z = 0;
for (const s of scored) {
s.w = Math.exp(s.total - max);
Z += s.w;
}
const origin = {};
const location = {};
let pAnon = 0;
let anonKnown = false;
for (const s of scored) {
s.w /= Z;
origin[s.h] = (origin[s.h] || 0) + s.w;
const where = s.l === '*' ? '*' : s.l;
location[where] = (location[where] || 0) + s.w;
if (s.pdc !== null && s.pdc !== undefined) {
pAnon += s.w * s.pdc;
anonKnown = true;
}
}
scored.sort((a, b) => b.w - a.w);
const prefs = {};
let covered = 0;
for (const s of scored) {
if (covered > 0.995 || s.w < 1e-5) break;
const pref = preferenceFor(ctx, s.h, s.l);
for (const [k, p] of Object.entries(pref)) prefs[k] = (prefs[k] || 0) + s.w * p;
covered += s.w;
}
for (const k of Object.keys(prefs)) prefs[k] /= covered || 1;
const originList = top(origin, 10).map(([country, p]) => ({ country, p, name: countryName(country) }));
const locationList = top(location, 6).map(([country, p]) => ({ country, p, name: country === '*' ? 'Elsewhere (travelling)' : countryName(country) }));
const preferences = top(prefs, 12).map(([key, p]) => ({ key, p }));
const network = ctx.ip
? {
country: ctx.ip.country || null,
type: ctx.net ? ctx.net.type : 'unknown',
anonymized: anonKnown ? pAnon : null,
detected: ctx.net ? ctx.net.anonymized : null,
asn: ctx.net ? ctx.net.asn : null,
org: ctx.ip.org || ctx.ip.isp || null,
reasons: ctx.net ? ctx.net.reasons.slice() : [],
providers: ctx.ip.providers || [],
}
: null;
if (network && ctx.tzKnown && network.country) {
const zoneCcs = (M.zoneCountries(ctx.tz) || []).map((z) => z.cc);
network.mismatch = !zoneCcs.includes(network.country) && network.type !== 'relay';
if (network.mismatch) network.reasons.push(`Timezone ${ctx.tz} (${zoneCcs.map(countryName).join(' / ')}) disagrees with the IP country (${countryName(network.country)})`);
}
const resolved = resolveSupported(prefs, ctx, originList, options);
const decision = decide(resolved, ctx, originList, options);
const reasons = explain(ctx, scored, decision, preferences, network, originList);
const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
return {
...decision,
candidates: resolved.candidates,
satisfaction: resolved.satisfaction,
preferences,
origin: originList,
location: locationList,
network,
privacy: ctx.privacy,
bot: ctx.bot,
reasons,
signals: {
languages: ctx.rawLanguages,
timezone: ctx.rawTimezone,
layouts: ctx.layouts.map((o) => ({ keys: o.keys, source: o.source, region: o.region, strength: o.strength, us: Boolean(o.us), trait: o.trait || undefined })),
ip: ctx.ip ? { country: ctx.ip.country, asn: ctx.net?.asn ?? null, org: ctx.ip.org || null, type: network?.type } : null,
apps: ctx.apps.map((a) => a.id),
referrer: ctx.referrerHost,
},
ms: Math.round((t1 - t0) * 10) / 10,
_scored: options.debug ? scored.slice(0, 50) : undefined,
};
}
Object.defineProperty(__exports, "normalizeSignals", { enumerable: true, get: () => normalizeSignals });
Object.defineProperty(__exports, "scoreHypothesis", { enumerable: true, get: () => scoreHypothesis });
Object.defineProperty(__exports, "analyze", { enumerable: true, get: () => analyze });
Object.defineProperty(__exports, "WEIGHTS", { enumerable: true, get: () => WEIGHTS });
  });
  __def("src/providers/registry.js", function (__exports, __req) {
const { COUNTRY_CODES } = __req("src/data/countries.js");
const str = (v) => (v === undefined || v === null || v === '' ? null : String(v));
const bool = (v) => v === true || v === 'true' || v === 'yes' || v === 1 || v === '1';
const cc = (v) => {
const s = str(v);
return s && /^[A-Za-z]{2}$/.test(s) ? s.toUpperCase() : null;
};
const asnOf = (v) => {
const m = /(\d{1,10})/.exec(String(v ?? ''));
return m ? Number(m[1]) : null;
};
const stripAs = (v) => (str(v) ? String(v).replace(/^AS\d+\s*/i, '').trim() || null : null);
const ianaOnly = (v) => (str(v) && /^[A-Za-z_]+\/[A-Za-z0-9_+\-/]+$/.test(v) ? v : null);
let nameToCode = null;
function countryFromName(name) {
if (!name) return null;
if (!nameToCode) {
nameToCode = new Map();
try {
const dn = new Intl.DisplayNames(['en'], { type: 'region' });
for (const code of COUNTRY_CODES) {
const n = dn.of(code);
if (n) nameToCode.set(n.toLowerCase(), code);
}
} catch {
}
for (const [n, c] of Object.entries({ 'united states of america': 'US', 'russian federation': 'RU', 'czech republic': 'CZ', 'south korea': 'KR', 'korea, republic of': 'KR', 'iran, islamic republic of': 'IR', 'viet nam': 'VN', 'türkiye': 'TR', turkey: 'TR', 'hong kong sar china': 'HK', 'the netherlands': 'NL', moldova: 'MD', 'republic of moldova': 'MD', kosovo: 'XK' })) nameToCode.set(n, c);
}
return nameToCode.get(String(name).toLowerCase()) || null;
}
function flags(o) {
const f = {};
for (const [k, v] of Object.entries(o)) if (v) f[k] = true;
return f;
}
const PROVIDERS = [
{
id: 'geojs', name: 'GeoJS', home: 'https://www.geojs.io',
url: (ip) => (ip ? `https://get.geojs.io/v1/ip/geo/${ip}.json` : 'https://get.geojs.io/v1/ip/geo.json'),
cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: 'no published limit', weight: 0.85,
parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.organization_name) || stripAs(d.organization) }),
},
{
id: 'ipwhois', name: 'ipwho.is', home: 'https://ipwhois.io',
url: (ip) => (ip ? `https://ipwho.is/${ip}` : 'https://ipwho.is/'),
cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000/day — browser calls are pooled PER SITE', weight: 0.85,
parse: (d) => (d.success === false ? null : { ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone?.id), asn: asnOf(d.connection?.asn), org: str(d.connection?.org), isp: str(d.connection?.isp) }),
},
{
id: 'ipinfo', name: 'IPinfo (legacy free)', home: 'https://ipinfo.io',
url: (ip, key) => `https://ipinfo.io/${ip ? `${ip}/` : ''}json${key ? `?token=${key}` : ''}`,
keyOptional: true, cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000/day keyless · 50,000/month with token', weight: 0.9,
parse: (d) => (d.bogon ? null : { ip: str(d.ip), country: cc(d.country), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.org), org: stripAs(d.org) }),
},
{
id: 'freeipapi', name: 'FreeIPAPI', home: 'https://freeipapi.com',
url: (ip) => `https://free.freeipapi.com/api/v1/json/${ip || ''}`,
cors: true, https: true, caps: ['geo', 'asn', 'proxy'], limit: '60/minute', weight: 0.75,
parse: (d) => ({
ip: str(d.ipAddress), country: cc(d.countryCode), region: str(d.regionName), city: str(d.cityName),
timezone: Array.isArray(d.timeZones) && d.timeZones.length === 1 ? ianaOnly(d.timeZones[0]) : null,
asn: asnOf(d.asn), org: str(d.asnOrganization), flags: flags({ proxy: bool(d.isProxy) }), checked: d.isProxy !== undefined,
}),
},
{
id: 'ipsb', name: 'IP.SB', home: 'https://ip.sb',
url: (ip) => `https://api.ip.sb/geoip${ip ? `/${ip}` : ''}`,
cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: 'fair use', weight: 0.75,
parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.asn_organization) || str(d.organization), isp: str(d.isp) }),
},
{
id: 'dbip', name: 'DB-IP', home: 'https://db-ip.com',
url: (ip) => `https://api.db-ip.com/v2/free/${ip || 'self'}`,
cors: true, https: true, caps: ['geo'], limit: '500/day', weight: 0.7,
parse: (d) => (d.error ? null : { ip: str(d.ipAddress), country: cc(d.countryCode), region: str(d.stateProv), city: str(d.city) }),
},
{
id: 'ipapico', name: 'ipapi.co', home: 'https://ipapi.co',
url: (ip) => `https://ipapi.co/${ip ? `${ip}/` : ''}json/`,
cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: 'trial: ~1,000/24h · not for production', weight: 0.8,
parse: (d) => (d.error ? null : { ip: str(d.ip), country: cc(d.country_code || d.country), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.org) }),
},
{
id: 'ipdatafree', name: 'ipdata.free', home: 'https://ipdata.free',
url: (ip) => `https://ipdata.free/${ip || ''}`,
cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000 city-level/day, then country only', weight: 0.75,
parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.time_zone?.name || d.timezone), asn: asnOf(d.asn?.asn ?? d.asn), org: str(d.asn?.name) || str(d.org) }),
},
{
id: 'countryis', name: 'country.is', home: 'https://country.is',
url: (ip) => `https://api.country.is/${ip || ''}`,
cors: true, https: true, caps: ['geo'], limit: 'open source, fair use', weight: 0.7,
parse: (d) => ({ ip: str(d.ip), country: cc(d.country) }),
},
{
id: 'ipquery', name: 'IPQuery', home: 'https://ipquery.io',
url: (ip) => `https://api.ipquery.io/${ip || ''}?format=json`,
cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'mobile'], limit: 'keyless, fair use', weight: 0.8,
parse: (d) => ({
ip: str(d.ip), country: cc(d.location?.country_code), region: str(d.location?.state), city: str(d.location?.city), timezone: ianaOnly(d.location?.timezone),
asn: asnOf(d.isp?.asn), org: str(d.isp?.org), isp: str(d.isp?.isp),
flags: flags({ hosting: bool(d.risk?.is_datacenter), vpn: bool(d.risk?.is_vpn), proxy: bool(d.risk?.is_proxy), tor: bool(d.risk?.is_tor), mobile: bool(d.risk?.is_mobile) }),
checked: Boolean(d.risk),
}),
},
{
id: 'cloudflare', name: 'Cloudflare trace', home: 'https://www.cloudflare.com/cdn-cgi/trace',
url: () => 'https://www.cloudflare.com/cdn-cgi/trace',
cors: 'maybe', https: true, format: 'text', caps: ['geo', 'relay'], limit: 'diagnostic endpoint, not an API', weight: 0.9,
parse: (d) => ({ ip: str(d.ip), country: d.loc && d.loc !== 'XX' ? cc(d.loc) : null, flags: flags({ relay: d.warp === 'on' || d.warp === 'plus', tor: d.loc === 'T1' }), warp: d.warp || null }),
},
{
id: 'cloudflare-self', name: 'Cloudflare trace (your own domain)', home: '/cdn-cgi/trace',
url: () => '/cdn-cgi/trace',
cors: 'same-origin', https: true, format: 'text', caps: ['geo', 'relay'], limit: 'free on any Cloudflare-proxied site — zero third parties', weight: 0.95,
parse: (d) => ({ ip: str(d.ip), country: d.loc && d.loc !== 'XX' ? cc(d.loc) : null, flags: flags({ relay: d.warp === 'on' || d.warp === 'plus', tor: d.loc === 'T1' }), warp: d.warp || null }),
},
{
id: 'wtfismyip', name: 'WTF is my IP', home: 'https://wtfismyip.com',
url: () => 'https://wtfismyip.com/json',
cors: 'maybe', https: true, caps: ['geo', 'tor'], limit: 'fair use', weight: 0.6,
parse: (d) => ({ ip: str(d.YourFuckingIPAddress), country: cc(d.YourFuckingCountryCode), isp: str(d.YourFuckingISP), flags: flags({ tor: bool(d.YourFuckingTorExit) }), checked: d.YourFuckingTorExit !== undefined }),
},
{
id: 'ipify', name: 'ipify (IP only)', home: 'https://www.ipify.org',
url: () => 'https://api64.ipify.org?format=json',
cors: true, https: true, caps: ['ip'], limit: 'unlimited', weight: 0,
parse: (d) => ({ ip: str(d.ip) }),
},
{
id: 'ipinfolite', name: 'IPinfo Lite', home: 'https://ipinfo.io/lite',
url: (ip, key) => `https://api.ipinfo.io/lite/${ip || 'me'}?token=${key}`,
key: true, cors: true, https: true, caps: ['geo', 'asn'], limit: 'unlimited with a free token (attribution)', weight: 0.9,
parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), asn: asnOf(d.asn), org: str(d.as_name) }),
},
{
id: 'ipapiis', name: 'ipapi.is', home: 'https://ipapi.is',
url: (ip, key) => `https://api.ipapi.is/?${[ip ? `q=${ip}` : '', key ? `key=${key}` : ''].filter(Boolean).join('&')}`,
keyOptional: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'mobile'], limit: 'keyless: 30/day, no flags · free key: 1,000/day with flags', weight: 0.8,
parse: (d) => {
const keyed = d.is_datacenter !== undefined;
return {
ip: str(d.ip),
country: cc(d.location?.country_code) || countryFromName(typeof d.country === 'string' ? d.country : d.location?.country),
city: str(d.location?.city || d.city), region: str(d.location?.state || d.region), timezone: ianaOnly(d.location?.timezone || d.timezone),
asn: asnOf(d.asn?.asn ?? d.asn), org: str(d.company?.name) || (typeof d.company === 'string' ? d.company : null) || stripAs(typeof d.asn === 'string' ? d.asn : d.asn?.org),
flags: flags({ hosting: bool(d.is_datacenter) || d.company?.type === 'hosting', vpn: bool(d.is_vpn), proxy: bool(d.is_proxy), tor: bool(d.is_tor), mobile: bool(d.is_mobile), satellite: bool(d.is_satellite) }),
checked: keyed,
};
},
},
{
id: 'iplocate', name: 'IPLocate', home: 'https://iplocate.io',
url: (ip, key) => `https://iplocate.io/api/lookup/${ip || ''}?apikey=${key}`,
key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'relay'], limit: '1,000/day free', weight: 0.85,
parse: (d) => ({
ip: str(d.ip), country: cc(d.country_code), city: str(d.city), region: str(d.subdivision), timezone: ianaOnly(d.time_zone),
asn: asnOf(d.asn?.asn), org: str(d.asn?.name) || str(d.company?.name),
flags: flags({ hosting: bool(d.privacy?.is_hosting) || d.asn?.type === 'hosting', vpn: bool(d.privacy?.is_vpn), proxy: bool(d.privacy?.is_proxy), tor: bool(d.privacy?.is_tor), relay: bool(d.privacy?.is_icloud_relay), satellite: bool(d.is_satellite) }),
checked: Boolean(d.privacy),
}),
},
{
id: 'ipregistry', name: 'Ipregistry', home: 'https://ipregistry.co',
url: (ip, key) => `https://api.ipregistry.co/${ip || ''}?key=${key}`,
key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'relay'], limit: 'free credits', weight: 0.85,
parse: (d) => ({
ip: str(d.ip), country: cc(d.location?.country?.code), city: str(d.location?.city), region: str(d.location?.region?.name), timezone: ianaOnly(d.time_zone?.id),
asn: asnOf(d.connection?.asn), org: str(d.connection?.organization),
flags: flags({ hosting: bool(d.security?.is_cloud_provider) || d.connection?.type === 'hosting', vpn: bool(d.security?.is_vpn), proxy: bool(d.security?.is_proxy), tor: bool(d.security?.is_tor || d.security?.is_tor_exit), relay: bool(d.security?.is_relay) }),
checked: Boolean(d.security),
}),
},
{
id: 'ipdata', name: 'ipdata', home: 'https://ipdata.co',
url: (ip, key) => `https://api.ipdata.co/${ip || ''}?api-key=${key}`,
key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'proxy', 'tor', 'relay', 'mobile'], limit: '1,500/day free', weight: 0.85,
parse: (d) => ({
ip: str(d.ip), country: cc(d.country_code), city: str(d.city), region: str(d.region), timezone: ianaOnly(d.time_zone?.name),
asn: asnOf(d.asn?.asn), org: str(d.asn?.name),
flags: flags({ hosting: bool(d.threat?.is_datacenter) || d.asn?.type === 'hosting', proxy: bool(d.threat?.is_proxy), tor: bool(d.threat?.is_tor), relay: bool(d.threat?.is_icloud_relay), mobile: Boolean(d.carrier?.name) }),
checked: Boolean(d.threat),
}),
},
{
id: 'ip2location', name: 'IP2Location.io', home: 'https://www.ip2location.io',
url: (ip, key) => `https://api.ip2location.io/?key=${key}${ip ? `&ip=${ip}` : ''}`,
key: true, cors: true, https: true, caps: ['geo', 'asn', 'proxy'], limit: 'free plan with key', weight: 0.8,
parse: (d) => ({ ip: str(d.ip), country: d.country_code === '-' ? null : cc(d.country_code), region: str(d.region_name), city: str(d.city_name), asn: asnOf(d.asn), org: str(d.as), flags: flags({ proxy: bool(d.is_proxy) }), checked: d.is_proxy !== undefined }),
},
{
id: 'ipgeolocation', name: 'ipgeolocation.io', home: 'https://ipgeolocation.io',
url: (ip, key) => `https://api.ipgeolocation.io/v2/ipgeo?apiKey=${key}${ip ? `&ip=${ip}` : ''}`,
key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000 credits/day free', weight: 0.8,
parse: (d) => ({ ip: str(d.ip), country: cc(d.location?.country_code2 || d.country_code2), region: str(d.location?.state_prov || d.state_prov), city: str(d.location?.city || d.city), timezone: ianaOnly(d.time_zone?.name), asn: asnOf(d.asn?.as_number ?? d.asn), org: str(d.asn?.organization) || str(d.organization) || str(d.isp) }),
},
{
id: 'ipapicom', name: 'ip-api.com', home: 'https://ip-api.com',
url: (ip, key) => (key ? `https://pro.ip-api.com/json/${ip || ''}?key=${key}&` : `http://ip-api.com/json/${ip || ''}?`) + 'fields=status,message,countryCode,regionName,city,timezone,isp,org,as,asname,mobile,proxy,hosting,query',
keyOptional: true, cors: true, https: false, caps: ['geo', 'tz', 'asn', 'hosting', 'proxy', 'mobile'], limit: '45/min, HTTP only (server-side) · HTTPS with a pro key', weight: 0.85,
parse: (d) => (d.status === 'fail' ? null : { ip: str(d.query), country: cc(d.countryCode), region: str(d.regionName), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.as), org: str(d.org) || str(d.asname), isp: str(d.isp), flags: flags({ hosting: bool(d.hosting), proxy: bool(d.proxy), mobile: bool(d.mobile) }), checked: d.hosting !== undefined }),
},
{
id: 'proxycheck', name: 'proxycheck.io', home: 'https://proxycheck.io',
url: (ip, key) => `https://proxycheck.io/v3/${ip}?key=${key}`,
key: true, needsIp: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor'], limit: 'free daily queries; CORS needs a public key', weight: 0.8,
parse: (d) => {
const rec = Object.entries(d).find(([k, v]) => v && typeof v === 'object' && (/[.:]/.test(k)))?.[1];
if (!rec) return null;
const det = rec.detections || {};
const v2proxy = rec.proxy === 'yes';
const type = String(rec.type || rec.network?.type || '').toLowerCase();
return {
country: cc(rec.location?.country_code || rec.isocode), timezone: ianaOnly(rec.location?.timezone || rec.timezone),
asn: asnOf(rec.network?.asn || rec.asn), org: str(rec.network?.organisation || rec.network?.provider || rec.organisation || rec.provider),
flags: flags({ vpn: bool(det.vpn) || type === 'vpn', proxy: bool(det.proxy) || v2proxy, tor: bool(det.tor) || type === 'tor', hosting: bool(det.hosting) || type === 'hosting' }),
checked: true,
};
},
},
{
id: 'vpnapi', name: 'vpnapi.io', home: 'https://vpnapi.io',
url: (ip, key) => `https://vpnapi.io/api/${ip}?key=${key}`,
key: true, needsIp: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'vpn', 'proxy', 'tor', 'relay'], limit: '1,000/day free', weight: 0.75,
parse: (d) => ({ ip: str(d.ip), country: cc(d.location?.country_code), timezone: ianaOnly(d.location?.time_zone), asn: asnOf(d.network?.autonomous_system_number), org: str(d.network?.autonomous_system_organization), flags: flags({ vpn: bool(d.security?.vpn), proxy: bool(d.security?.proxy), tor: bool(d.security?.tor), relay: bool(d.security?.relay) }), checked: Boolean(d.security) }),
},
{
id: 'iphub', name: 'IPHub', home: 'https://iphub.info',
url: (ip) => `https://v2.api.iphub.info/ip/${ip}`,
headers: (key) => ({ 'X-Key': key }),
key: true, needsIp: true, cors: 'maybe', https: true, caps: ['geo', 'asn', 'hosting'], limit: '1,000/day free', weight: 0.7,
parse: (d) => ({ ip: str(d.ip), country: cc(d.countryCode), asn: asnOf(d.asn), org: str(d.isp), flags: flags({ hosting: d.block === 1 }), checked: d.block !== undefined }),
},
];
const PROVIDER_MAP = Object.fromEntries(PROVIDERS.map((p) => [p.id, p]));
const DEFAULT_GEO = ['geojs', 'ipwhois', 'ipinfo', 'freeipapi', 'ipsb', 'dbip', 'ipdatafree', 'ipapico', 'countryis'];
const DEFAULT_DETECTORS = ['ipquery'];
const KEYED_DETECTORS = ['iplocate', 'ipapiis', 'ipregistry', 'ipdata', 'proxycheck', 'vpnapi', 'ip2location', 'iphub', 'ipapicom'];
function parseTrace(text) {
const out = {};
for (const line of String(text).split('\n')) {
const i = line.indexOf('=');
if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
}
return out;
}
function customProvider({ id = 'custom', url, parse, weight = 1, caps = ['geo', 'tz', 'asn'] }) {
return {
id, name: id, home: url, url: typeof url === 'function' ? url : () => url, cors: 'same-origin', https: true, caps, limit: 'yours', weight,
parse: parse || ((d) => ({ ip: str(d.ip), country: cc(d.country), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.org), isp: str(d.isp), flags: d.flags || {}, checked: Boolean(d.checked) })),
};
}
Object.defineProperty(__exports, "countryFromName", { enumerable: true, get: () => countryFromName });
Object.defineProperty(__exports, "parseTrace", { enumerable: true, get: () => parseTrace });
Object.defineProperty(__exports, "customProvider", { enumerable: true, get: () => customProvider });
Object.defineProperty(__exports, "PROVIDERS", { enumerable: true, get: () => PROVIDERS });
Object.defineProperty(__exports, "PROVIDER_MAP", { enumerable: true, get: () => PROVIDER_MAP });
Object.defineProperty(__exports, "DEFAULT_GEO", { enumerable: true, get: () => DEFAULT_GEO });
Object.defineProperty(__exports, "DEFAULT_DETECTORS", { enumerable: true, get: () => DEFAULT_DETECTORS });
Object.defineProperty(__exports, "KEYED_DETECTORS", { enumerable: true, get: () => KEYED_DETECTORS });
  });
  __def("src/providers/lookup.js", function (__exports, __req) {
const { PROVIDER_MAP, DEFAULT_GEO, DEFAULT_DETECTORS, KEYED_DETECTORS, parseTrace } = __req("src/providers/registry.js");
const CB_KEY = 'sherlang:cb';
const CACHE_KEY = 'sherlang:ip:v1';
const memory = new Map();
function storage(kind) {
try {
const s = kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
if (!s) return null;
const probe = '__sherlang__';
s.setItem(probe, '1');
s.removeItem(probe);
return s;
} catch {
return null;
}
}
function readJSON(store, key) {
try {
if (!store) return memory.get(key) ?? null;
const raw = store.getItem(key);
return raw ? JSON.parse(raw) : null;
} catch {
return null;
}
}
function writeJSON(store, key, value) {
try {
if (!store) memory.set(key, value);
else store.setItem(key, JSON.stringify(value));
} catch {
}
}
function breaker() {
const store = storage('local');
const state = readJSON(store, CB_KEY) || {};
const now = Date.now();
return {
open: (id) => (state[id] || 0) > now,
trip: (id, ms) => {
state[id] = now + ms;
writeJSON(store, CB_KEY, state);
},
};
}
function shuffle(list, seed) {
const a = list.slice();
let x = seed || 1;
for (let i = a.length - 1; i > 0; i--) {
x = (x * 1103515245 + 12345) & 0x7fffffff;
const j = x % (i + 1);
[a[i], a[j]] = [a[j], a[i]];
}
return a;
}
async function callProvider(p, { ip, key, fetchImpl, timeout, signal }) {
const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
const timer = ctrl ? setTimeout(() => ctrl.abort(), timeout) : null;
const onAbort = () => ctrl && ctrl.abort();
if (signal) signal.addEventListener?.('abort', onAbort);
const t0 = Date.now();
try {
const res = await fetchImpl(p.url(ip, key), {
signal: ctrl?.signal,
headers: { Accept: p.format === 'text' ? 'text/plain' : 'application/json', ...(p.headers && key ? p.headers(key) : {}) },
credentials: 'omit',
referrerPolicy: 'no-referrer',
});
if (!res.ok) {
const retry = Number(res.headers?.get?.('retry-after')) || 0;
const err = new Error(`HTTP ${res.status}`);
err.status = res.status;
err.retry = retry;
throw err;
}
const body = p.format === 'text' ? parseTrace(await res.text()) : await res.json();
const parsed = p.parse(body);
if (!parsed) throw new Error('empty answer');
return { ok: true, id: p.id, ms: Date.now() - t0, data: { ...parsed, provider: p.id } };
} catch (error) {
return { ok: false, id: p.id, ms: Date.now() - t0, error: error.name === 'AbortError' ? 'timeout' : error.message, status: error.status, retry: error.retry };
} finally {
if (timer) clearTimeout(timer);
if (signal) signal.removeEventListener?.('abort', onAbort);
}
}
function mergeAnswers(answers) {
const votes = {};
const out = { ip: null, country: null, region: null, city: null, timezone: null, asn: null, org: null, isp: null, flags: {}, checked: false, votes, providers: [] };
for (const a of answers) {
const d = a.data;
const p = PROVIDER_MAP[d.provider];
const w = p ? p.weight : 1;
if (d.country) votes[d.country] = (votes[d.country] || 0) + w;
for (const k of ['ip', 'region', 'city', 'timezone', 'asn', 'org', 'isp']) if (!out[k] && d[k]) out[k] = d[k];
for (const [k, v] of Object.entries(d.flags || {})) {
if (!v) continue;
out.flags[k] = true;
out.flags[`${k}Source`] = out.flags[`${k}Source`] ? `${out.flags[`${k}Source`]}, ${p ? p.name : d.provider}` : p ? p.name : d.provider;
}
if (d.checked) out.checked = true;
}
const ranked = Object.entries(votes).sort((a, b) => b[1] - a[1]);
out.country = ranked[0] ? ranked[0][0] : null;
out.agreement = ranked.length ? ranked[0][1] / ranked.reduce((s, [, v]) => s + v, 0) : 0;
return out;
}
async function lookupIP(o = {}) {
const fetchImpl = o.fetch || globalThis.fetch?.bind(globalThis);
if (!fetchImpl) throw new Error('sherlang: no fetch available');
const timeout = o.timeout ?? 2500;
const keys = o.keys || {};
const ip = o.ip || null;
const cacheStore = o.cache === false ? null : storage(o.cache === 'local' ? 'local' : 'session');
const cacheTtl = o.cacheTtl ?? 6 * 3600e3;
if (!ip && o.cache !== false) {
const hit = readJSON(cacheStore, CACHE_KEY);
if (hit && hit.at && Date.now() - hit.at < cacheTtl) return { ...hit.value, cached: true };
}
const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
const pageHttps = isBrowser ? globalThis.location?.protocol === 'https:' : true;
const cb = breaker();
const usable = (id) => {
const p = typeof id === 'object' ? id : PROVIDER_MAP[id];
if (!p) return null;
if (p.key && !keys[p.id]) return null;
if (isBrowser && !p.https && pageHttps && !keys[p.id]) return null; // mixed content
if (!isBrowser && p.cors === 'same-origin') return null;
if (cb.open(p.id)) return null;
return p;
};
const geoIds = o.providers || DEFAULT_GEO;
const detIds = o.detectors || [...DEFAULT_DETECTORS, ...KEYED_DETECTORS.filter((id) => keys[id])];
if (o.endpoint) {
const ep = typeof o.endpoint === 'string' ? { id: 'endpoint', url: () => o.endpoint, parse: (d) => d, weight: 1, https: true, cors: 'same-origin' } : o.endpoint;
const r = await callProvider(ep, { ip, key: null, fetchImpl, timeout, signal: o.signal });
if (r.ok) {
const merged = mergeAnswers([{ ...r, data: { ...r.data, provider: ep.id } }]);
merged.providers = [{ id: ep.id, ok: true, ms: r.ms, country: r.data.country }];
return merged;
}
}
const seed = Math.floor(Date.now() / 3600e3) ^ (isBrowser ? (globalThis.navigator?.userAgent?.length || 7) : 7);
let geo = shuffle(geoIds.map(usable).filter(Boolean), seed);
if (o.cloudflareSelf && isBrowser) geo = [PROVIDER_MAP['cloudflare-self'], ...geo];
const detectors = detIds.map(usable).filter(Boolean).filter((p) => !p.needsIp || ip);
const later = detIds.map(usable).filter(Boolean).filter((p) => p.needsIp && !ip);
const quorum = o.quorum ?? 2;
const parallel = o.parallel ?? 3;
const results = [];
const log = [];
const record = (r) => {
log.push({ id: r.id, ok: r.ok, ms: r.ms, country: r.ok ? r.data.country || null : null, error: r.ok ? undefined : r.error });
if (r.ok) results.push(r);
else if (r.status === 429 || r.status === 403 || r.error === 'timeout' || (r.status >= 500 && r.status < 600)) cb.trip(r.id, Math.min(24 * 3600e3, Math.max(10 * 60e3, (r.retry || 0) * 1000)));
};
const agreed = () => {
const v = {};
for (const r of results) if (r.data.country) v[r.data.country] = (v[r.data.country] || 0) + 1;
return Object.values(v).some((n) => n >= quorum);
};
const detectorRun = Promise.all(detectors.map((p) => callProvider(p, { ip, key: keys[p.id], fetchImpl, timeout, signal: o.signal }).then(record)));
const queue = geo.slice();
const workers = Array.from({ length: Math.min(parallel, queue.length) }, async () => {
while (queue.length && !agreed()) {
const p = queue.shift();
record(await callProvider(p, { ip, key: keys[p.id], fetchImpl, timeout, signal: o.signal }));
}
});
await Promise.all([...workers, detectorRun]);
const foundIp = ip || results.find((r) => r.data.ip)?.data.ip;
if (later.length && foundIp) {
await Promise.all(later.map((p) => callProvider(p, { ip: foundIp, key: keys[p.id], fetchImpl, timeout, signal: o.signal }).then(record)));
}
const merged = mergeAnswers(results);
merged.providers = log;
if (!ip && merged.country && o.cache !== false) writeJSON(cacheStore, CACHE_KEY, { at: Date.now(), value: merged });
return merged;
}
Object.defineProperty(__exports, "mergeAnswers", { enumerable: true, get: () => mergeAnswers });
Object.defineProperty(__exports, "lookupIP", { enumerable: true, get: () => lookupIP });
  });
  __def("src/signals/browser.js", function (__exports, __req) {
const { parseTag } = __req("src/core/bcp47.js");
const CHOICE_KEY = 'sherlang:choice';
const CHOICE_COOKIE = 'sherlang_lang';
function safeLocal() {
try {
return globalThis.localStorage || null;
} catch {
return null;
}
}
function readCookie(name) {
try {
const m = new RegExp(`(?:^|; )${name}=([^;]*)`).exec(globalThis.document?.cookie || '');
return m ? decodeURIComponent(m[1]) : null;
} catch {
return null;
}
}
function readStoredChoice() {
const ls = safeLocal();
try {
const raw = ls && ls.getItem(CHOICE_KEY);
if (raw) {
const v = JSON.parse(raw);
if (v && v.lang) return { lang: v.lang, source: 'stored', at: v.at };
}
} catch {
}
const c = readCookie(CHOICE_COOKIE);
return c ? { lang: c, source: 'stored' } : null;
}
function rememberChoice(lang, { cookie = true, days = 365 } = {}) {
const ls = safeLocal();
try {
ls && ls.setItem(CHOICE_KEY, JSON.stringify({ lang, at: Date.now() }));
} catch {
}
if (cookie && globalThis.document) {
try {
globalThis.document.cookie = `${CHOICE_COOKIE}=${encodeURIComponent(lang)}; Path=/; Max-Age=${days * 86400}; SameSite=Lax`;
} catch {
}
}
}
function forgetChoice() {
const ls = safeLocal();
try {
ls && ls.removeItem(CHOICE_KEY);
} catch {
}
try {
if (globalThis.document) globalThis.document.cookie = `${CHOICE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
} catch {
}
}
function readUrlLanguage({ urlParam = 'lang', pathPrefix = true, supported } = {}) {
const loc = globalThis.location;
if (!loc) return null;
try {
const q = new URLSearchParams(loc.search).get(urlParam);
if (q && parseTag(q)) return { lang: q, source: 'url' };
} catch {
}
if (pathPrefix && supported && supported.length) {
const seg = (loc.pathname || '').split('/').filter(Boolean)[0];
if (seg) {
const hit = supported.find((s) => s.toLowerCase() === seg.toLowerCase());
if (hit) return { lang: hit, source: 'url' };
}
}
return null;
}
function collectBrowserSignals(options = {}) {
const nav = globalThis.navigator || {};
const languages = nav.languages && nav.languages.length ? [...nav.languages] : nav.language ? [nav.language] : [];
let intlLocale = null;
let timezone = null;
try {
const ro = Intl.DateTimeFormat().resolvedOptions();
intlLocale = ro.locale || null;
timezone = ro.timeZone || null;
} catch {
}
const ua = nav.userAgent || '';
const iOS = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
const safari = iOS || (/Safari\//.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|YaBrowser|SamsungBrowser/.test(ua));
const brave = Boolean(nav.brave);
const win = globalThis.window;
const letterboxed = Boolean(win && win.innerWidth && win.innerWidth % 100 === 0 && win.innerHeight % 100 === 0);
let referrer = null;
try {
const doc = globalThis.document;
if (doc && doc.referrer) {
const r = new URL(doc.referrer);
if (!globalThis.location || r.hostname !== globalThis.location.hostname) referrer = doc.referrer;
}
} catch {
}
let explicit = null;
if (options.respectUrl !== false) explicit = readUrlLanguage({ urlParam: options.urlParam, pathPrefix: options.pathPrefix !== false, supported: options.supported });
if (!explicit && options.respectStored !== false) explicit = readStoredChoice();
const tzOffset = new Date().getTimezoneOffset();
return {
languages,
intlLocale,
timezone,
tzOffset,
userAgent: ua,
referrer,
explicit,
browser: {
safari,
brave,
webdriver: Boolean(nav.webdriver),
rfp: timezone === 'UTC' && letterboxed && languages.join(',') === 'en-US,en',
},
};
}
Object.defineProperty(__exports, "readStoredChoice", { enumerable: true, get: () => readStoredChoice });
Object.defineProperty(__exports, "rememberChoice", { enumerable: true, get: () => rememberChoice });
Object.defineProperty(__exports, "forgetChoice", { enumerable: true, get: () => forgetChoice });
Object.defineProperty(__exports, "readUrlLanguage", { enumerable: true, get: () => readUrlLanguage });
Object.defineProperty(__exports, "collectBrowserSignals", { enumerable: true, get: () => collectBrowserSignals });
  });
  __def("src/data/layouts.js", function (__exports, __req) {
const LAYOUT_MAP_RULES = [
{ id: 'de-CH', lang: 'de', region: 'CH', keys: { KeyY: 'z', Semicolon: 'ö', Quote: 'ä', BracketLeft: 'ü', Minus: "'" } },
{ id: 'fr-CH', lang: 'fr', region: 'CH', keys: { KeyY: 'z', Semicolon: 'é', Quote: 'à', BracketLeft: 'è' } },
{ id: 'de', lang: 'de', keys: { KeyY: 'z', KeyZ: 'y', Semicolon: 'ö', Quote: 'ä', Minus: 'ß' } },
{ id: 'fr-BE', lang: 'fr', region: 'BE', keys: { KeyQ: 'a', KeyW: 'z', Semicolon: 'm', Backslash: 'µ' } },
{ id: 'fr', lang: 'fr', keys: { KeyQ: 'a', KeyW: 'z', Semicolon: 'm' } },
{ id: 'cs', lang: 'cs', keys: { Digit2: 'ě', Digit3: 'š', Digit5: 'ř' } },
{ id: 'sk', lang: 'sk', keys: { Digit2: 'ľ', Digit3: 'š', Digit5: 'ť' } },
{ id: 'hu', lang: 'hu', keys: { Digit0: 'ö', Semicolon: 'é', Quote: 'á' } },
{ id: 'pl-214', lang: 'pl', keys: { KeyY: 'z', Semicolon: 'ł' } },
{ id: 'tr-Q', lang: 'tr', keys: { KeyI: 'ı', Quote: 'i' } },
{ id: 'tr-F', lang: 'tr', keys: { KeyQ: 'f', KeyW: 'g', KeyE: 'ğ' } },
{ id: 'az', lang: 'az', keys: { Quote: 'ə' } },
{ id: 'es-ES', lang: 'es', region: 'ES', keys: { Semicolon: 'ñ', Backquote: 'º' } },
{ id: 'es-419', lang: 'es', region: '419', keys: { Semicolon: 'ñ', Backquote: '|' } },
{ id: 'pt-PT', lang: 'pt', region: 'PT', keys: { Semicolon: 'ç', Quote: 'º' } },
{ id: 'pt-BR', lang: 'pt', region: 'BR', keys: { Semicolon: 'ç', Quote: '~' } },
{ id: 'it', lang: 'it', keys: { Semicolon: 'ò', Quote: 'à', BracketLeft: 'è' } },
{ id: 'et', lang: 'et', keys: { Semicolon: 'ö', Quote: 'ä', BracketRight: 'õ' } },
{ id: 'sv-fi', lang: ['sv', 'fi'], keys: { Semicolon: 'ö', Quote: 'ä', BracketLeft: 'å' } },
{ id: 'nb', lang: 'nb', keys: { Semicolon: 'ø', Quote: 'æ', BracketLeft: 'å' } },
{ id: 'da', lang: 'da', keys: { Semicolon: 'æ', Quote: 'ø', BracketLeft: 'å' } },
{ id: 'is', lang: 'is', keys: { Semicolon: 'æ', BracketLeft: 'ð' } },
{ id: 'lt', lang: 'lt', keys: { Digit1: 'ą', Digit2: 'č', Digit3: 'ę' } },
{ id: 'ro', lang: 'ro', keys: { BracketLeft: 'ă', Semicolon: 'ș' } },
{ id: 'hr-sl', lang: ['hr', 'sl', 'bs', 'sr'], keys: { BracketLeft: 'š', BracketRight: 'đ', Semicolon: 'č', Quote: 'ć' } },
{ id: 'ja-JIS', lang: 'ja', region: 'JP', keys: { BracketLeft: '@', Quote: ':', Equal: '^' } },
{ id: 'en-GB', lang: 'en', region: 'GB', keys: { Backslash: '#', Quote: "'" } },
{ id: 'dvorak', lang: 'en', trait: 'dvorak', keys: { KeyQ: "'", KeyW: ',', KeyE: '.' } },
{ id: 'colemak', lang: 'en', trait: 'colemak', keys: { KeyE: 'f', KeyR: 'p', KeyS: 'r' } },
{ id: 'us', lang: null, keys: { KeyQ: 'q', KeyY: 'y', Semicolon: ';', Quote: "'" } },
];
const CHAR_SIGNATURES = [
{ chars: 'їєґ', langs: ['uk'], strength: 1 },
{ chars: 'ў', langs: ['be'], strength: 1 },
{ chars: 'әғқңөұүһ', langs: ['kk'], strength: 0.9 },
{ chars: 'ңөү', langs: ['ky', 'kk', 'tt', 'mn'], strength: 0.5 },
{ chars: 'ҳҷқӣғӯ', langs: ['tg'], strength: 0.9 },
{ chars: 'ҙҫҡ', langs: ['ba'], strength: 1 },
{ chars: 'җ', langs: ['tt'], strength: 0.9 },
{ chars: 'ђћџљњј', langs: ['sr', 'mk'], strength: 0.8 },
{ chars: 'ѓќѕ', langs: ['mk'], strength: 1 },
{ chars: 'ъ', langs: ['ru', 'bg'], strength: 0.6 },
{ chars: 'ыэё', langs: ['ru', 'be'], strength: 0.7 },
{ chars: 'щи', langs: ['ru', 'uk', 'bg'], strength: 0.4 },
{ chars: 'і', langs: ['uk', 'be', 'kk'], strength: 0.6 },
{ chars: 'ąęłśźżćń', langs: ['pl'], strength: 0.9 },
{ chars: 'řěů', langs: ['cs'], strength: 1 },
{ chars: 'ľĺŕôä', langs: ['sk'], strength: 0.7 },
{ chars: 'őű', langs: ['hu'], strength: 1 },
{ chars: 'ğı', langs: ['tr', 'az'], strength: 0.9 },
{ chars: 'ə', langs: ['az'], strength: 1 },
{ chars: 'șțăîâ', langs: ['ro'], strength: 0.8 },
{ chars: 'ñ¿¡', langs: ['es'], strength: 0.8 },
{ chars: 'ãõ', langs: ['pt'], strength: 0.8 },
{ chars: 'ç', langs: ['fr', 'pt', 'ca', 'tr', 'sq'], strength: 0.3 },
{ chars: 'œ', langs: ['fr'], strength: 0.9 },
{ chars: 'èàù', langs: ['fr', 'it', 'ca'], strength: 0.4 },
{ chars: 'ß', langs: ['de'], strength: 1 },
{ chars: 'äöü', langs: ['de', 'fi', 'sv', 'et', 'hu', 'tr'], strength: 0.3 },
{ chars: 'å', langs: ['sv', 'nb', 'da', 'fi'], strength: 0.6 },
{ chars: 'æø', langs: ['nb', 'da'], strength: 0.9 },
{ chars: 'ðþ', langs: ['is'], strength: 1 },
{ chars: 'ėįųū', langs: ['lt'], strength: 0.9 },
{ chars: 'āēīūģķļņ', langs: ['lv'], strength: 0.8 },
{ chars: 'đ', langs: ['hr', 'bs', 'sr', 'vi'], strength: 0.6 },
{ chars: 'čšž', langs: ['hr', 'sl', 'bs', 'cs', 'sk', 'lt', 'lv'], strength: 0.3 },
{ chars: 'ëç', langs: ['sq'], strength: 0.3 },
{ chars: 'ươạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ', langs: ['vi'], strength: 1 },
];
const SCRIPT_RANGES = [
{ re: /[\u0370-\u03ff]/, langs: ['el'], strength: 1 },
{ re: /[\u0590-\u05ff]/, langs: ['he'], strength: 1 },
{ re: /[پچژگ]/, langs: ['fa', 'ur'], strength: 0.8 },
{ re: /[ٹڈڑںے]/, langs: ['ur'], strength: 1 },
{ re: /[\u0600-\u06ff]/, langs: ['ar'], strength: 0.6 },
{ re: /[\u10a0-\u10ff]/, langs: ['ka'], strength: 1 },
{ re: /[\u0530-\u058f]/, langs: ['hy'], strength: 1 },
{ re: /[\u0900-\u097f]/, langs: ['hi', 'mr', 'ne'], strength: 0.8 },
{ re: /[\u0980-\u09ff]/, langs: ['bn'], strength: 1 },
{ re: /[\u0a00-\u0a7f]/, langs: ['pa'], strength: 1 },
{ re: /[\u0a80-\u0aff]/, langs: ['gu'], strength: 1 },
{ re: /[\u0b80-\u0bff]/, langs: ['ta'], strength: 1 },
{ re: /[\u0c00-\u0c7f]/, langs: ['te'], strength: 1 },
{ re: /[\u0c80-\u0cff]/, langs: ['kn'], strength: 1 },
{ re: /[\u0d00-\u0d7f]/, langs: ['ml'], strength: 1 },
{ re: /[\u0d80-\u0dff]/, langs: ['si'], strength: 1 },
{ re: /[\u0e00-\u0e7f]/, langs: ['th'], strength: 1 },
{ re: /[\u0e80-\u0eff]/, langs: ['lo'], strength: 1 },
{ re: /[\u1780-\u17ff]/, langs: ['km'], strength: 1 },
{ re: /[\u1000-\u109f]/, langs: ['my'], strength: 1 },
{ re: /[\u1200-\u137f]/, langs: ['am', 'ti'], strength: 0.9 },
{ re: /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/, langs: ['ko'], strength: 1 },
{ re: /[\u3040-\u30ff]/, langs: ['ja'], strength: 1 },
{ re: /[\u3100-\u312f\u31a0-\u31bf]/, langs: ['zh-Hant'], strength: 1, region: 'TW' }, // Zhuyin = Taiwan
{ re: /[们这说时来会对发还过么为国学问关开门见长东车马鸟龙]/, langs: ['zh-Hans'], strength: 0.9 },
{ re: /[們這說時來會對發還過麼為國學問關開門見長東車馬鳥龍]/, langs: ['zh-Hant'], strength: 0.9 },
{ re: /[\u4e00-\u9fff]/, langs: ['zh-Hans', 'zh-Hant', 'ja'], strength: 0.3 },
];
Object.defineProperty(__exports, "LAYOUT_MAP_RULES", { enumerable: true, get: () => LAYOUT_MAP_RULES });
Object.defineProperty(__exports, "CHAR_SIGNATURES", { enumerable: true, get: () => CHAR_SIGNATURES });
Object.defineProperty(__exports, "SCRIPT_RANGES", { enumerable: true, get: () => SCRIPT_RANGES });
  });
  __def("src/signals/keyboard.js", function (__exports, __req) {
const { LAYOUT_MAP_RULES, CHAR_SIGNATURES, SCRIPT_RANGES } = __req("src/data/layouts.js");
function classifyLayoutMap(map) {
if (!map) return null;
const get = (code) => String((typeof map.get === 'function' ? map.get(code) : map[code]) || '').toLowerCase();
for (const rule of LAYOUT_MAP_RULES) {
if (Object.entries(rule.keys).every(([code, ch]) => get(code) === ch)) {
if (rule.id === 'us') return { us: true, keys: [], source: 'layoutMap', label: 'US QWERTY', strength: 1 };
return { keys: rule.lang ? [].concat(rule.lang) : [], region: rule.region || null, source: 'layoutMap', label: rule.id, trait: rule.trait || null, strength: Array.isArray(rule.lang) ? 0.7 : 1 };
}
}
return null;
}
async function readLayoutMap() {
try {
const kb = globalThis.navigator && globalThis.navigator.keyboard;
if (!kb || typeof kb.getLayoutMap !== 'function') return null;
const map = await kb.getLayoutMap();
return classifyLayoutMap(map);
} catch {
return null;
}
}
function charEvidence(ch) {
if (!ch) return [];
const c = ch.toLowerCase();
const out = [];
for (const sig of CHAR_SIGNATURES) if (sig.chars.includes(c)) out.push({ id: sig.chars, langs: sig.langs, strength: sig.strength });
for (const r of SCRIPT_RANGES) if (r.re.test(ch)) out.push({ id: r.re.source, langs: r.langs, strength: r.strength, region: r.region });
return out;
}
function observationsFromCounts(counts) {
const groups = Object.values(counts);
const score = {};
const label = {};
for (const g of groups) {
const confidence = Math.min(1, 0.55 + 0.15 * g.count);
const spec = 1 / Math.sqrt(g.langs.length);
for (const l of g.langs) {
score[l] = 1 - (1 - (score[l] || 0)) * (1 - g.strength * confidence * spec);
label[l] = [...new Set([...(label[l] || []), ...g.sample])].slice(0, 6);
}
}
const out = [];
const covered = new Set();
for (const [l, s] of Object.entries(score).sort((a, b) => b[1] - a[1])) {
if (s < 0.5) continue;
const region = groups.find((g) => g.region && g.langs.includes(l))?.region || null;
out.push({ keys: [l], source: 'typed', strength: Math.round(s * 100) / 100, region, label: `${l} (${label[l].join(' ')})` });
covered.add(l);
}
for (const g of groups) {
if (g.langs.some((l) => covered.has(l))) continue;
out.push({ keys: g.langs.slice(), source: 'typed', strength: Math.round(g.strength * 60) / 100, label: `${g.langs.join('/')} (${g.sample.join(' ')})` });
g.langs.forEach((l) => covered.add(l));
}
return out;
}
function typedEvidence(text) {
const counts = {};
for (const ch of String(text || '')) {
for (const e of charEvidence(ch)) {
const g = (counts[e.id] = counts[e.id] || { langs: e.langs, strength: e.strength, region: e.region, count: 0, sample: [] });
g.count++;
if (!g.sample.includes(ch.toLowerCase())) g.sample.push(ch.toLowerCase());
}
}
return observationsFromCounts(counts);
}
const IGNORE_SELECTOR = 'input[type=password],[autocomplete^="cc-"],[autocomplete="one-time-code"],[data-sherlang-ignore]';
function createKeyboardObserver({ target = globalThis.document, onChange, debounce = 400, ignore } = {}) {
const counts = {};
let timer = null;
let last = '';
const emit = () => {
timer = null;
const obs = observationsFromCounts(counts);
const sig = JSON.stringify(obs.map((o) => [o.keys, o.strength >= 0.8]));
if (sig !== last) {
last = sig;
onChange && onChange(obs);
}
};
const feed = (text, el) => {
if (!text) return;
if (el && el.closest && el.closest(IGNORE_SELECTOR)) return;
if (ignore && el && ignore(el)) return;
let touched = false;
for (const ch of String(text).slice(0, 16)) {
for (const e of charEvidence(ch)) {
const g = (counts[e.id] = counts[e.id] || { langs: e.langs, strength: e.strength, region: e.region, count: 0, sample: [] });
g.count++;
if (g.sample.length < 4 && !g.sample.includes(ch.toLowerCase())) g.sample.push(ch.toLowerCase());
touched = true;
}
}
if (touched && !timer) timer = setTimeout(emit, debounce);
};
const onBeforeInput = (e) => {
if (e.inputType && !/^insert(Text|CompositionText|ReplacementText)$/.test(e.inputType)) return;
if (e.isComposing) return;
feed(e.data, e.target);
};
const onCompositionEnd = (e) => feed(e.data, e.target);
const onKeyDown = (e) => {
if (supportsBeforeInput || e.isComposing || e.metaKey || (e.ctrlKey && !e.altKey)) return;
if (e.key && [...e.key].length === 1) feed(e.key, e.target);
};
const supportsBeforeInput = typeof globalThis.InputEvent !== 'undefined' && 'getTargetRanges' in (globalThis.InputEvent.prototype || {});
if (target && target.addEventListener) {
target.addEventListener('beforeinput', onBeforeInput, true);
target.addEventListener('compositionend', onCompositionEnd, true);
target.addEventListener('keydown', onKeyDown, true);
}
return {
observations: () => observationsFromCounts(counts),
feed: (text) => feed(text, null),
reset() {
for (const k of Object.keys(counts)) delete counts[k];
last = '';
},
stop() {
if (timer) clearTimeout(timer);
if (target && target.removeEventListener) {
target.removeEventListener('beforeinput', onBeforeInput, true);
target.removeEventListener('compositionend', onCompositionEnd, true);
target.removeEventListener('keydown', onKeyDown, true);
}
},
};
}
Object.defineProperty(__exports, "classifyLayoutMap", { enumerable: true, get: () => classifyLayoutMap });
Object.defineProperty(__exports, "readLayoutMap", { enumerable: true, get: () => readLayoutMap });
Object.defineProperty(__exports, "charEvidence", { enumerable: true, get: () => charEvidence });
Object.defineProperty(__exports, "observationsFromCounts", { enumerable: true, get: () => observationsFromCounts });
Object.defineProperty(__exports, "typedEvidence", { enumerable: true, get: () => typedEvidence });
Object.defineProperty(__exports, "createKeyboardObserver", { enumerable: true, get: () => createKeyboardObserver });
  });
  __def("src/ui/prompt.js", function (__exports, __req) {
const CSS = `
:host{all:initial}
.wrap{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;
background:color-mix(in oklab,var(--sl-ink) 38%,transparent);backdrop-filter:blur(6px);
animation:fade .22s ease both;font:16px/1.45 var(--sl-font)}
.wrap.bottom{place-items:end center;background:transparent;backdrop-filter:none;pointer-events:none}
.card{pointer-events:auto;width:min(420px,100%);background:var(--sl-paper);color:var(--sl-ink);border-radius:18px;
box-shadow:0 1px 0 color-mix(in oklab,var(--sl-ink) 10%,transparent),0 24px 60px -18px color-mix(in oklab,var(--sl-ink) 45%,transparent);
padding:24px;animation:rise .32s cubic-bezier(.2,.9,.25,1.2) both}
h2{margin:0 0 4px;font:700 22px/1.2 var(--sl-font);letter-spacing:-.01em}
p{margin:0 0 18px;color:color-mix(in oklab,var(--sl-ink) 62%,var(--sl-paper))}
.opts{display:grid;gap:10px}
button.opt{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;
padding:14px 16px;border-radius:12px;border:1.5px solid color-mix(in oklab,var(--sl-ink) 14%,transparent);font:600 18px/1.2 var(--sl-font);
transition:transform .12s ease,border-color .12s ease,background .12s ease}
button.opt:hover{border-color:var(--sl-accent);background:color-mix(in oklab,var(--sl-accent) 8%,var(--sl-paper))}
button.opt:focus-visible{outline:3px solid color-mix(in oklab,var(--sl-accent) 55%,transparent);outline-offset:2px}
button.opt:active{transform:scale(.985)}
button.opt.lead{background:var(--sl-accent);border-color:var(--sl-accent);color:var(--sl-on-accent)}
button.opt.lead:hover{background:color-mix(in oklab,var(--sl-accent) 88%,var(--sl-ink))}
.hint{font:500 13px/1 var(--sl-font);opacity:.7}
.row{display:flex;align-items:center;justify-content:space-between;margin-top:16px;gap:12px}
label{display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;user-select:none}
input{accent-color:var(--sl-accent);width:16px;height:16px;margin:0}
button.more{all:unset;cursor:pointer;font-size:14px;color:var(--sl-accent);text-decoration:underline;text-underline-offset:3px}
.list{display:none;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin-top:12px;max-height:220px;overflow:auto}
.list.open{display:grid}
.list button{all:unset;cursor:pointer;padding:8px 10px;border-radius:8px;font-size:15px;border:1px solid color-mix(in oklab,var(--sl-ink) 12%,transparent)}
.list button:hover{border-color:var(--sl-accent)}
@keyframes fade{from{opacity:0}}
@keyframes rise{from{opacity:0;transform:translateY(10px) scale(.98)}}
@media (prefers-reduced-motion:reduce){.wrap,.card{animation:none}}
`;
function el(tag, attrs = {}, children = []) {
const n = document.createElement(tag);
for (const [k, v] of Object.entries(attrs)) {
if (k === 'text') n.textContent = v;
else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
else if (v !== false && v !== null && v !== undefined) n.setAttribute(k, v === true ? '' : v);
}
for (const c of [].concat(children)) if (c) n.append(c);
return n;
}
function showPrompt(input, options = {}) {
const prompt = input && input.prompt ? input.prompt : input;
if (!prompt || typeof document === 'undefined') return { close() {} };
const {
onChoose = () => {},
onDismiss = () => {},
mount = document.body,
accent = '#5b2bd6',
onAccent = '#ffffff',
paper = null,
ink = null,
font = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif',
position = 'center',
all = (input && input.candidates) || [],
remember = true,
} = options;
const dark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
const host = el('div', { 'data-sherlang': 'prompt' });
const root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
host.style.setProperty('--sl-accent', accent);
host.style.setProperty('--sl-on-accent', onAccent);
host.style.setProperty('--sl-paper', paper || (dark ? '#17151c' : '#ffffff'));
host.style.setProperty('--sl-ink', ink || (dark ? '#f3f0f7' : '#1c1a22'));
host.style.setProperty('--sl-font', font);
const lastFocus = document.activeElement;
let rememberBox;
const done = (tag) => {
close();
onChoose(tag, { remember: rememberBox ? rememberBox.checked : remember });
};
const opts = prompt.options.map((o, i) =>
el('button', { class: `opt${i === 0 ? ' lead' : ''}`, type: 'button', lang: o.tag, dir: o.dir || 'auto', onclick: () => done(o.tag) }, [
el('span', { text: o.label }),
el('span', { class: 'hint', text: i === 0 ? '↵' : '' }),
]),
);
const shown = new Set(prompt.options.map((o) => o.tag));
const rest = all.filter((c) => !shown.has(c.tag));
const list = el('div', { class: `list${prompt.showAll ? ' open' : ''}`, role: 'list' }, rest.map((c) => el('button', { type: 'button', lang: c.tag, role: 'listitem', onclick: () => done(c.tag), text: c.label })));
rememberBox = el('input', { type: 'checkbox', checked: remember });
const card = el('div', { class: 'card', role: 'dialog', 'aria-modal': position === 'center' ? 'true' : 'false', 'aria-labelledby': 'sl-title', lang: prompt.lang, dir: prompt.dir }, [
el('h2', { id: 'sl-title', text: prompt.title }),
el('p', { text: prompt.subtitle }),
el('div', { class: 'opts' }, opts),
el('div', { class: 'row' }, [
el('label', {}, [rememberBox, el('span', { text: prompt.remember })]),
rest.length ? el('button', { class: 'more', type: 'button', 'aria-expanded': prompt.showAll ? 'true' : 'false', onclick: (e) => { list.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', list.classList.contains('open')); }, text: prompt.other }) : null,
]),
list,
]);
const wrap = el('div', { class: `wrap ${position}`, onclick: (e) => { if (e.target === wrap && position === 'center') dismiss(); } }, card);
const onKey = (e) => {
if (e.key === 'Escape') dismiss();
if (e.key === 'Tab') {
const f = [...root.querySelectorAll('button,input')].filter((n) => n.offsetParent !== null);
if (!f.length) return;
const i = f.indexOf(root.activeElement || document.activeElement);
if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
}
};
const style = el('style', { text: CSS });
root.append(style, wrap);
mount.append(host);
document.addEventListener('keydown', onKey, true);
requestAnimationFrame(() => opts[0] && opts[0].focus());
function close() {
document.removeEventListener('keydown', onKey, true);
host.remove();
if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function dismiss() {
close();
onDismiss();
}
return { close };
}
Object.defineProperty(__exports, "showPrompt", { enumerable: true, get: () => showPrompt });
  });
  __def("src/index.js", function (__exports, __req) {
const { analyze } = __req("src/core/engine.js");
const { lookupIP } = __req("src/providers/lookup.js");
const { collectBrowserSignals, rememberChoice, forgetChoice } = __req("src/signals/browser.js");
const { readLayoutMap, createKeyboardObserver } = __req("src/signals/keyboard.js");
const __t0_lnal = __req("src/core/engine.js"); Object.defineProperty(__exports, "analyze", { enumerable: true, get: () => __t0_lnal.analyze }); Object.defineProperty(__exports, "normalizeSignals", { enumerable: true, get: () => __t0_lnal.normalizeSignals }); Object.defineProperty(__exports, "WEIGHTS", { enumerable: true, get: () => __t0_lnal.WEIGHTS });
const __t0_nsmz = __req("src/core/bcp47.js"); Object.defineProperty(__exports, "parseTag", { enumerable: true, get: () => __t0_nsmz.parseTag }); Object.defineProperty(__exports, "langKey", { enumerable: true, get: () => __t0_nsmz.langKey }); Object.defineProperty(__exports, "parseAcceptLanguage", { enumerable: true, get: () => __t0_nsmz.parseAcceptLanguage }); Object.defineProperty(__exports, "collapseLanguages", { enumerable: true, get: () => __t0_nsmz.collapseLanguages });
const __t0_leok = __req("src/core/policy.js"); Object.defineProperty(__exports, "buildPrompt", { enumerable: true, get: () => __t0_leok.buildPrompt }); Object.defineProperty(__exports, "DEFAULT_POLICY", { enumerable: true, get: () => __t0_leok.DEFAULT_POLICY });
const __t0_miwy = __req("src/core/explain.js"); Object.defineProperty(__exports, "countryName", { enumerable: true, get: () => __t0_miwy.countryName });
const __t0_3428 = __req("src/providers/lookup.js"); Object.defineProperty(__exports, "lookupIP", { enumerable: true, get: () => __t0_3428.lookupIP }); Object.defineProperty(__exports, "mergeAnswers", { enumerable: true, get: () => __t0_3428.mergeAnswers });
const __t0_zt1k = __req("src/providers/registry.js"); Object.defineProperty(__exports, "PROVIDERS", { enumerable: true, get: () => __t0_zt1k.PROVIDERS }); Object.defineProperty(__exports, "PROVIDER_MAP", { enumerable: true, get: () => __t0_zt1k.PROVIDER_MAP }); Object.defineProperty(__exports, "DEFAULT_GEO", { enumerable: true, get: () => __t0_zt1k.DEFAULT_GEO }); Object.defineProperty(__exports, "DEFAULT_DETECTORS", { enumerable: true, get: () => __t0_zt1k.DEFAULT_DETECTORS }); Object.defineProperty(__exports, "KEYED_DETECTORS", { enumerable: true, get: () => __t0_zt1k.KEYED_DETECTORS }); Object.defineProperty(__exports, "customProvider", { enumerable: true, get: () => __t0_zt1k.customProvider }); Object.defineProperty(__exports, "parseTrace", { enumerable: true, get: () => __t0_zt1k.parseTrace }); Object.defineProperty(__exports, "countryFromName", { enumerable: true, get: () => __t0_zt1k.countryFromName });
const __t0_gams = __req("src/providers/classify.js"); Object.defineProperty(__exports, "classifyNetwork", { enumerable: true, get: () => __t0_gams.classifyNetwork });
const __t0_r750 = __req("src/signals/browser.js"); Object.defineProperty(__exports, "collectBrowserSignals", { enumerable: true, get: () => __t0_r750.collectBrowserSignals }); Object.defineProperty(__exports, "readStoredChoice", { enumerable: true, get: () => __t0_r750.readStoredChoice }); Object.defineProperty(__exports, "rememberChoice", { enumerable: true, get: () => __t0_r750.rememberChoice }); Object.defineProperty(__exports, "forgetChoice", { enumerable: true, get: () => __t0_r750.forgetChoice }); Object.defineProperty(__exports, "readUrlLanguage", { enumerable: true, get: () => __t0_r750.readUrlLanguage });
const __t0_ydgb = __req("src/signals/keyboard.js"); Object.defineProperty(__exports, "readLayoutMap", { enumerable: true, get: () => __t0_ydgb.readLayoutMap }); Object.defineProperty(__exports, "classifyLayoutMap", { enumerable: true, get: () => __t0_ydgb.classifyLayoutMap }); Object.defineProperty(__exports, "createKeyboardObserver", { enumerable: true, get: () => __t0_ydgb.createKeyboardObserver }); Object.defineProperty(__exports, "typedEvidence", { enumerable: true, get: () => __t0_ydgb.typedEvidence }); Object.defineProperty(__exports, "charEvidence", { enumerable: true, get: () => __t0_ydgb.charEvidence });
const __t0_32ii = __req("src/data/languages.js"); Object.defineProperty(__exports, "LANGUAGES", { enumerable: true, get: () => __t0_32ii.LANGUAGES }); Object.defineProperty(__exports, "endonym", { enumerable: true, get: () => __t0_32ii.endonym }); Object.defineProperty(__exports, "englishName", { enumerable: true, get: () => __t0_32ii.englishName }); Object.defineProperty(__exports, "isRtl", { enumerable: true, get: () => __t0_32ii.isRtl });
const __t0_n6pd = __req("src/data/countries.js"); Object.defineProperty(__exports, "COUNTRIES", { enumerable: true, get: () => __t0_n6pd.COUNTRIES }); Object.defineProperty(__exports, "COUNTRY_CODES", { enumerable: true, get: () => __t0_n6pd.COUNTRY_CODES });
const __t0_ssc7 = __req("src/core/model.js"); Object.defineProperty(__exports, "allZones", { enumerable: true, get: () => __t0_ssc7.allZones }); Object.defineProperty(__exports, "zoneCountries", { enumerable: true, get: () => __t0_ssc7.zoneCountries });
const __t0_xku8 = __req("src/data/prompt-i18n.js"); Object.defineProperty(__exports, "PROMPT_STRINGS", { enumerable: true, get: () => __t0_xku8.PROMPT_STRINGS }); Object.defineProperty(__exports, "promptStrings", { enumerable: true, get: () => __t0_xku8.promptStrings });
const __t0_uc8u = __req("src/ui/prompt.js"); Object.defineProperty(__exports, "showPrompt", { enumerable: true, get: () => __t0_uc8u.showPrompt });
const VERSION = '1.0.0';
async function detect(options = {}) {
const browser = typeof window !== 'undefined' ? collectBrowserSignals(options) : {};
const layouts = [];
if (options.keyboard !== false) {
const map = await readLayoutMap();
if (map) layouts.push(map);
}
if (options.layouts) layouts.push(...options.layouts);
let ip = null;
if (options.ip) {
try {
ip = await lookupIP(options.ip === true ? {} : options.ip);
} catch {
ip = null;
}
}
const signals = { ...browser, layouts, ip, ...(options.signals || {}) };
if (options.signals && options.signals.layouts) signals.layouts = [...layouts, ...options.signals.layouts];
return analyze(signals, options);
}
function createSherlang(options = {}) {
const listeners = { change: new Set(), choose: new Set() };
let signals = null;
let result = null;
let typed = [];
let observer = null;
const emit = (type, payload) => listeners[type].forEach((fn) => fn(payload));
const rerun = () => {
if (!signals) return result;
const next = analyze({ ...signals, layouts: [...(signals.layouts || []), ...typed] }, options);
const changed = !result || next.language !== result.language || next.ask !== result.ask;
result = next;
if (changed) emit('change', result);
return result;
};
return {
get result() {
return result;
},
async detect() {
const browser = typeof window !== 'undefined' ? collectBrowserSignals(options) : {};
const layouts = [];
if (options.keyboard !== false) {
const map = await readLayoutMap();
if (map) layouts.push(map);
}
let ip = null;
if (options.ip) {
try {
ip = await lookupIP(options.ip === true ? {} : options.ip);
} catch {
ip = null;
}
}
signals = { ...browser, layouts: [...layouts, ...(options.layouts || [])], ip, ...(options.signals || {}) };
result = null;
return rerun();
},
observe(target) {
if (observer) return () => observer.stop();
observer = createKeyboardObserver({
target,
onChange: (obs) => {
typed = obs;
rerun();
},
});
return () => {
observer.stop();
observer = null;
};
},
feedTyped(obs) {
typed = obs;
return rerun();
},
choose(lang, { remember = true } = {}) {
if (remember) rememberChoice(lang);
if (signals) signals = { ...signals, explicit: { lang, source: 'stored' } };
emit('choose', lang);
return rerun();
},
reset() {
forgetChoice();
if (signals) signals = { ...signals, explicit: null };
return rerun();
},
on(type, fn) {
listeners[type].add(fn);
return () => listeners[type].delete(fn);
},
destroy() {
if (observer) observer.stop();
listeners.change.clear();
listeners.choose.clear();
},
};
}
Object.defineProperty(__exports, "detect", { enumerable: true, get: () => detect });
Object.defineProperty(__exports, "createSherlang", { enumerable: true, get: () => createSherlang });
Object.defineProperty(__exports, "VERSION", { enumerable: true, get: () => VERSION });
  });
  global.Sherlang = __req('src/index.js');
})(typeof globalThis !== 'undefined' ? globalThis : this);
