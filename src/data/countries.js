// Country atlas: who is online, which languages they actually run, how comfy English is, how often
// they sit behind a VPN.
//
// Row: CC users eng vpn | lang:first/listed ... @lang:layout ...
//   users   internet users, millions (≈2025-26, DataReportal/ITU-style estimates, rounded)
//   eng     comfort with an English UI for this community, 0..1 (EF EPI-ish, adjusted for web users)
//   vpn     share of users who routinely browse through a VPN / proxy (censorship, blocked apps, habit)
//   lang:first/listed
//           first  = % whose browser/OS puts this language FIRST (device language)
//           listed = % who have it ANYWHERE in navigator.languages (Chrome auto-adds en-US/en!)
//   @lang:N % who have this keyboard layout installed (only where it differs from "listed")
// The FIRST language token is the community's identity/titular language.
// Numbers are honest estimates for modelling, not census data — PRs with better sources welcome.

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

export const COUNTRIES = {};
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

export const COUNTRY_CODES = Object.keys(COUNTRIES);
