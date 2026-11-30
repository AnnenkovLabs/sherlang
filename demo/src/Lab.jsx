import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { analyze, collectBrowserSignals, readLayoutMap, lookupIP, typedEvidence, createKeyboardObserver, countryName, PROVIDERS, COUNTRY_CODES, LANGUAGES, VERSION } from './engine.js';
import { ORGS, NET_TYPES, BROWSERS, APPS, AUDIENCES, DEFAULT_SITE } from './catalog.js';
import { PRESETS, GROUPS, BLANK_CASE, DEVICE_CASE, presetState } from './presets.js';
import { simSignals, ipFrom, stageFromLive, zoneOffset } from './sim.js';
import { Segmented, Fold, LanguageChips, Keycaps, ClockField, IpFields, BrowserFields, TypingField, CasePicker, SitePanel, Tabs } from './controls.jsx';
import { Stamp, Odds, Preferences, EntryLine, MiniVerdict, WhoWhere, NetworkCard, ChooserPreview, DeductionLog, CodeSnippet, MRZ } from './verdict.jsx';
import './lab.css';

const ROWS = ['lang', 'kbd', 'clock', 'ip', 'browser', 'typing'];
const NET_WORD = Object.fromEntries(NET_TYPES);
const BROWSER_WORD = Object.fromEntries(BROWSERS);
const pct = (p) => `${Math.round((p || 0) * 100)}%`;

function ipSummary(ip) {
  if (!ip.country) return 'no IP evidence';
  const org = ip.org === 'custom' ? ip.custom?.label : ORGS.find((o) => o.id === ip.org && o.org)?.label.split(' · ')[0];
  return [ip.country, org, ip.type !== 'auto' ? NET_WORD[ip.type] : null].filter(Boolean).join(' · ');
}

function browserSummary(st) {
  const apps = APPS.filter(([id]) => st.apps.includes(id)).map(([, label]) => label);
  return [BROWSER_WORD[st.browser], ...apps, st.bot ? 'Crawler' : null, st.referrer ? `from ${st.referrer}` : null].filter(Boolean).join(' · ');
}

export default function Lab({ allowNetwork = false }) {
  const [mode, setMode] = useState('sim');
  const [caseId, setCaseId] = useState(PRESETS[0].id);
  const [baseState, setBaseState] = useState(() => presetState(PRESETS[0]));
  const [st, setSt] = useState(baseState);
  const [typedText, setTypedText] = useState('');
  const [open, setOpen] = useState(() => new Set(PRESETS[0].focus));
  const [tab, setTab] = useState('see');
  const [siteOpen, setSiteOpen] = useState(false);
  const [site, setSite] = useState(DEFAULT_SITE);
  const [audienceId, setAudienceId] = useState('global');
  const [threshold, setThreshold] = useState(0.8);
  const [live, setLive] = useState(null);
  const [liveTyped, setLiveTyped] = useState([]);
  const [liveIp, setLiveIp] = useState({ status: allowNetwork ? 'idle' : 'off', data: null });
  const [manualIp, setManualIp] = useState({ country: '', type: 'auto', org: 'none' });
  const [stampSeen, setStampSeen] = useState(true);
  const liveField = useRef(null);
  const stampRef = useRef(null);

  const current = PRESETS.find((p) => p.id === caseId) || (caseId === 'device' ? DEVICE_CASE : BLANK_CASE);
  const index = PRESETS.findIndex((p) => p.id === caseId);
  const typed = useMemo(() => typedEvidence(typedText), [typedText]);
  const dirty = st !== baseState || typedText !== '';

  const applyCase = useCallback((id, state, focus) => {
    setCaseId(id);
    setBaseState(state);
    setSt(state);
    setTypedText('');
    setOpen(new Set(focus));
  }, []);
  const pickPreset = useCallback((p) => applyCase(p.id, presetState(p), p.focus), [applyCase]);
  const step = useCallback(
    (d) => {
      const i = PRESETS.findIndex((p) => p.id === caseId);
      const next = i < 0 ? (d > 0 ? 0 : PRESETS.length - 1) : (i + d + PRESETS.length) % PRESETS.length;
      pickPreset(PRESETS[next]);
    },
    [caseId, pickPreset],
  );
  const patch = (p) => setSt((s) => ({ ...s, ...p }));
  const patchIp = (p) => setSt((s) => ({ ...s, ip: { ...s.ip, ...p } }));
  const toggleRow = (id) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allOpen = ROWS.every((r) => open.has(r));

  // ← → walk through the case files, unless you are typing or steering a control.
  useEffect(() => {
    if (mode !== 'sim') return undefined;
    const onKey = (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const t = e.target;
      if (t && t.closest && t.closest('input, select, textarea, [role=tab], [role=radio], [contenteditable], .case-menu')) return;
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, step]);

  // The pocket stamp shows up once the real one scrolls away.
  useEffect(() => {
    const el = stampRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setStampSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Live mode: read this very browser.
  useEffect(() => {
    if (mode !== 'live') return undefined;
    let alive = true;
    const b = collectBrowserSignals({ respectStored: false, respectUrl: false });
    setLive({ ...b, layoutMap: null });
    readLayoutMap().then((m) => alive && setLive((x) => ({ ...x, layoutMap: m })));
    // Pre-fill the IP country only when the clock alone is telling (UTC says nothing).
    const loc = analyze({ timezone: b.timezone }).location[0];
    const guess = loc && loc.p >= 0.5 && loc.country !== '*' ? loc.country : '';
    setManualIp((m) => (m.country ? m : { ...m, country: guess }));
    if (allowNetwork) {
      setLiveIp({ status: 'loading', data: null });
      lookupIP({ timeout: 2500 })
        .then((d) => alive && setLiveIp({ status: d && d.country ? 'ready' : 'failed', data: d }))
        .catch(() => alive && setLiveIp({ status: 'failed', data: null }));
    }
    const obs = createKeyboardObserver({ target: liveField.current || document, onChange: (o) => alive && setLiveTyped(o) });
    return () => {
      alive = false;
      obs.stop();
    };
  }, [mode, allowNetwork]);

  // Copy what this browser reports into an editable traveller.
  const startFromDevice = async () => {
    const b = collectBrowserSignals({ respectStored: false, respectUrl: false });
    const layoutMap = live?.layoutMap ?? (await readLayoutMap());
    let ip = null;
    let data = liveIp.data;
    if (!data && allowNetwork) data = await lookupIP({ timeout: 2500 }).catch(() => null);
    if (data && data.country) ip = { country: data.country, type: 'auto', orgName: data.org || data.isp || null, asn: data.asn || null };
    else if (manualIp.country) ip = manualIp;
    applyCase('device', stageFromLive({ ...b, layoutMap }, ip), DEVICE_CASE.focus);
    setMode('sim');
  };

  const audience = AUDIENCES.find((a) => a[0] === audienceId)[2];
  const opts = useMemo(() => ({ supported: site.length ? site : ['en'], audience, default: 'en', policy: { autoThreshold: threshold } }), [site, audience, threshold]);

  const signals = useMemo(() => {
    if (mode === 'sim') return simSignals(st, typed);
    if (!live) return { languages: [], layouts: [] };
    return {
      languages: live.languages,
      intlLocale: live.intlLocale,
      timezone: live.timezone,
      userAgent: live.userAgent,
      referrer: live.referrer,
      browser: live.browser,
      layouts: [...(live.layoutMap ? [live.layoutMap] : []), ...liveTyped],
      ip: liveIp.data && liveIp.data.country ? liveIp.data : ipFrom(manualIp),
    };
  }, [mode, st, typed, live, liveTyped, liveIp, manualIp]);

  const result = useMemo(() => analyze(signals, opts), [signals, opts]);
  const verdictFor = useCallback(
    (p) => {
      const r = analyze(simSignals(presetState(p)), opts);
      return { tag: r.candidates[0]?.tag || '—', pct: pct(r.confidence), ask: r.ask, bot: r.bot };
    },
    [opts],
  );

  const anon = result.network ? result.network.anonymized ?? 0 : 0;
  const netAlert = Boolean(result.network && (anon >= 0.5 || result.network.mismatch));
  const tabs = [
    ['see', 'What they see'],
    ['why', 'Why', result.reasons.length ? String(result.reasons.length) : null],
    ['net', 'Network', netAlert ? '!' : null],
    ['code', 'Code'],
  ];

  const single = st.browser === 'safari' || st.browser === 'brave';
  const tor = st.browser === 'tor';
  const langHint = tor ? 'Tor always reports en-US, en' : single ? 'Safari and Brave show sites only the first one' : 'Their own ranking, top first';

  return (
    <div className="lab">
      <header className="masthead">
        <div className="brand">
          <span className="wordmark">sherlang</span>
          <span className="tagline">language passport control · v{VERSION}</span>
        </div>
        <Segmented
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            ['sim', 'Stage a traveller'],
            ['live', 'Use my device'],
          ]}
        />
      </header>

      <div className="deskbar">
        {mode === 'sim' ? (
          <>
            <CasePicker
              presets={PRESETS}
              groups={GROUPS}
              current={current}
              index={index}
              dirty={dirty}
              onPick={pickPreset}
              onStep={step}
              onBlank={() => applyCase('blank', presetState(BLANK_CASE), BLANK_CASE.focus)}
              onDevice={startFromDevice}
              verdictFor={verdictFor}
            />
            <div className="case-meta">
              <p className="case-note">{current.note}</p>
              <p className="case-tip">
                <b>Try</b> {current.tip}
                {dirty ? (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => {
                      setSt(baseState);
                      setTypedText('');
                    }}
                  >
                    Reset the case
                  </button>
                ) : null}
              </p>
            </div>
          </>
        ) : (
          <div className="case-meta">
            <p className="case-note">Reading this browser right now: languages, clock, layout map and whatever you type.</p>
            <p className="case-tip">{allowNetwork ? 'The IP goes through the public mirrors.' : 'IP lookups are off in this sandbox, so pick the IP by hand.'}</p>
          </div>
        )}
        <button type="button" className={`site-btn${siteOpen ? ' on' : ''}`} aria-expanded={siteOpen} onClick={() => setSiteOpen((v) => !v)}>
          <span className="site-gear" aria-hidden="true">
            ⚙︎
          </span>
          <span className="site-txt">
            <b>Your site</b>
            <small>
              {site.length} languages · auto at {pct(threshold)}
            </small>
          </span>
        </button>
      </div>
      {siteOpen ? (
        <SitePanel site={site} onSite={setSite} audienceId={audienceId} onAudience={setAudienceId} threshold={threshold} onThreshold={setThreshold} onClose={() => setSiteOpen(false)} />
      ) : null}

      <div className="passport">
        <main className="spread">
          <div className="page evidence">
            <header className="page-head">
              <h2 className="page-title">
                Evidence <span lang="uk">Докази</span>
              </h2>
              {mode === 'sim' ? (
                <button type="button" className="ghost-btn" onClick={() => setOpen(allOpen ? new Set() : new Set(ROWS))}>
                  {allOpen ? 'Fold all' : 'Open all'}
                </button>
              ) : null}
            </header>
            {mode === 'sim' ? (
              <div className="folds">
                <Fold id="lang" icon="文" title="Browser languages" summary={st.languages.join(' · ') || 'none exposed'} hint={langHint} open={open.has('lang')} onToggle={toggleRow}>
                  <LanguageChips value={st.languages} onChange={(languages) => patch({ languages })} disabledFrom={single ? 1 : null} />
                </Fold>
                <Fold id="kbd" icon="⌨︎" title="Keyboard layouts" summary={['en', ...st.layouts].join(' + ')} hint="Installed layouts, Latin is always there" open={open.has('kbd')} onToggle={toggleRow}>
                  <Keycaps value={st.layouts} onChange={(layouts) => patch({ layouts })} typed={typed} />
                </Fold>
                <Fold id="clock" icon="◷" title="Device clock" summary={st.timezone ? `${st.timezone} · ${zoneOffset(st.timezone)}` : 'not set'} hint="The timezone the device reports" open={open.has('clock')} onToggle={toggleRow}>
                  <ClockField value={st.timezone} onChange={(timezone) => patch({ timezone })} ipCountry={st.ip.country} />
                </Fold>
                <Fold id="ip" icon="⌁" title="IP address" summary={ipSummary(st.ip)} hint="What the IP mirrors would report" open={open.has('ip')} onToggle={toggleRow}>
                  <IpFields ip={st.ip} onChange={patchIp} />
                </Fold>
                <Fold id="browser" icon="▣" title="Browser and apps" summary={browserSummary(st)} hint="Engine, app and where they came from" open={open.has('browser')} onToggle={toggleRow}>
                  <BrowserFields st={st} patch={patch} />
                </Fold>
                <Fold id="typing" icon="✎" title="Typing test" summary={typed.length ? `seen ${typed.map((o) => o.keys[0]).join(', ')}` : 'nothing typed yet'} hint="Only telltale letters count, never the text" open={open.has('typing')} onToggle={toggleRow}>
                  <TypingField value={typedText} onChange={setTypedText} typed={typed} />
                </Fold>
              </div>
            ) : (
              <LiveEvidence live={live} liveIp={liveIp} allowNetwork={allowNetwork} manualIp={manualIp} setManualIp={setManualIp} liveField={liveField} liveTyped={liveTyped} onStage={startFromDevice} />
            )}
          </div>

          <div className="page verdict">
            <div className="verdict-pane">
              <h2 className="page-title">
                Verdict <span lang="uk">Вердикт</span>
              </h2>
              <div ref={stampRef}>
                <Stamp result={result} />
              </div>
              <Odds result={result} />
              <EntryLine result={result} />
              <Tabs label="Verdict details" value={tab} onChange={setTab} tabs={tabs} />
              <div className="tab-panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
                {tab === 'see' ? <ChooserPreview result={result} /> : null}
                {tab === 'why' ? (
                  <>
                    <DeductionLog result={result} />
                    <WhoWhere result={result} />
                    <Preferences result={result} />
                  </>
                ) : null}
                {tab === 'net' ? <NetworkCard result={result} /> : null}
                {tab === 'code' ? (
                  <>
                    <p className="code-cap">The same verdict in your own code · computed in {result.ms} ms</p>
                    <CodeSnippet signals={signals} site={site} threshold={threshold} />
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </main>
        <MRZ result={result} />
      </div>
      <footer className="colophon">
        {PROVIDERS.length} IP mirrors · {COUNTRY_CODES.length} countries · {Object.keys(LANGUAGES).length} languages · offline VPN and datacenter atlas · MIT
      </footer>
      <MiniVerdict result={result} show={!stampSeen} onJump={() => stampRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} />
    </div>
  );
}

function LiveEvidence({ live, liveIp, allowNetwork, manualIp, setManualIp, liveField, liveTyped, onStage }) {
  const rows = live
    ? [
        ['Languages', live.languages.join(', ') || '—'],
        ['UI locale', live.intlLocale || '—'],
        ['Clock', live.timezone ? `${live.timezone} · ${zoneOffset(live.timezone)}` : '—'],
        ['Layout map', live.layoutMap ? live.layoutMap.label : 'not exposed here (Chromium only, blocked in iframes)'],
        ['Privacy', live.browser.safari ? 'WebKit: one language only' : live.browser.brave ? 'Brave: one language only' : live.browser.rfp ? 'resistFingerprinting' : 'full list exposed'],
      ]
    : [];
  return (
    <div className="live">
      {live ? (
        <dl className="facts">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="muted">Reading…</p>
      )}
      <section className="live-block">
        <h3 className="live-h">IP address</h3>
        {allowNetwork && liveIp.status !== 'failed' ? (
          <p className="ev-hint">
            {liveIp.status === 'loading' || liveIp.status === 'idle'
              ? 'Asking the mirrors…'
              : `${liveIp.data?.country ? countryName(liveIp.data.country) : '—'} · mirrors agree ${Math.round((liveIp.data?.agreement || 0) * 100)}%`}
          </p>
        ) : (
          <IpFields ip={manualIp} onChange={(p) => setManualIp((m) => ({ ...m, ...p }))} />
        )}
      </section>
      <section className="live-block">
        <h3 className="live-h">Typing test</h3>
        <p className="ev-hint">Type in each of your layouts. Only telltale letters count, never the text.</p>
        <TypingField inputRef={liveField} typed={liveTyped} />
      </section>
      <button type="button" className="stage-btn" onClick={onStage} disabled={!live}>
        Edit these clues as a traveller
      </button>
    </div>
  );
}
