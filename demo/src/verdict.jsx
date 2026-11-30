import { useMemo, useState } from 'react';
import { showPrompt } from './engine.js';
import { flag, tagLabel } from './catalog.js';

const pct = (p) => `${Math.round((p || 0) * 100)}%`;

function hash(s) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const VISAS = 'VISAS · ВІЗИ · WIZY · VISUM · 签证 · تأشيرة · VİZE · ビザ · אשרה · वीज़ा · 비자 · ვიზა · VISADO';

export function Stamp({ result }) {
  const top = result.candidates[0];
  const label = result.bot ? 'Default' : top ? top.label : '—';
  const status = result.bot ? 'Crawler · no popup' : result.source === 'stored' ? 'Stored choice' : result.ask ? `Ask · ${result.options.length} options` : 'Auto-switch';
  const from = result.origin[0]?.country;
  const at = result.location[0]?.country;
  const route = from && at ? (from === at ? from : `${from} → ${at === '*' ? '··' : at}`) : '';
  const date = useMemo(() => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(), []);
  // Re-mount on every new verdict so the stamp lands again, at a slightly different angle.
  const key = `${top?.tag}-${Math.round((top?.p || 0) * 20)}-${result.ask}-${result.bot}`;
  const tilt = (hash(key) % 9) - 4;
  return (
    <div className="stamp-zone">
      <span className="stamp-visas" aria-hidden="true">
        {VISAS}
      </span>
      <div key={key} className={`stamp${result.ask ? ' ask' : ''}`} style={{ '--tilt': `${tilt}deg` }} role="status">
        <span className="stamp-top">Sherlang · verdict</span>
        <span className="stamp-lang" lang={result.bot ? undefined : top?.tag}>
          {label}
        </span>
        <span className="stamp-row">
          <b>{pct(result.confidence)}</b>
          <i>{status}</i>
        </span>
        <span className="stamp-date">
          {date}
          {route ? ` · ${route}` : ''}
        </span>
      </div>
    </div>
  );
}

export function Odds({ result }) {
  const rows = result.candidates.filter((c) => c.p >= 0.005).slice(0, 4);
  const pref = result.preferences[0];
  const unshipped = !result.bot && pref && pref.p >= 0.2 && !result.candidates.some((c) => c.key === pref.key);
  return (
    <div className="odds">
      {rows.map((c, i) => (
        <div key={c.tag} className={`odd${i === 0 ? ' lead' : ''}`}>
          <span className="odd-name" lang={c.tag}>
            {c.label}
            {c.english && c.english !== c.label ? <small lang="en">{c.english}</small> : null}
          </span>
          <span className="odd-bar">
            <span style={{ width: pct(c.p) }} />
          </span>
          <span className="odd-p">{pct(c.p)}</span>
        </div>
      ))}
      {unshipped ? (
        <p className="odds-warn">
          They would rather read <b lang={pref.key}>{tagLabel(pref.key)}</b> ({pct(pref.p)}), which your site does not ship.
        </p>
      ) : null}
    </div>
  );
}

/** Before your site's list is applied: what they would pick among every language there is. */
export function Preferences({ result }) {
  const rows = result.preferences.filter((x) => x.p >= 0.01).slice(0, 5);
  if (!rows.length) return null;
  return (
    <p className="odds-raw">
      Among all languages they would pick{' '}
      {rows.map((x, i) => (
        <span key={x.key}>
          {i ? ' · ' : ''}
          <code>{x.key}</code> {pct(x.p)}
        </span>
      ))}
    </p>
  );
}

const NET_SHORT = { residential: 'Home', mobile: 'Mobile', datacenter: 'Datacenter', vpn: 'VPN', tor: 'Tor exit', relay: 'Relay', satellite: 'Satellite', unknown: 'Unknown' };

/** The entry record under the odds: where they are from, where they are, what they came through. */
export function EntryLine({ result }) {
  const o = result.origin[0];
  const l = result.location[0];
  const n = result.network;
  const anon = n ? n.anonymized ?? 0 : 0;
  const alert = n && (anon >= 0.5 || n.mismatch);
  const place = (x) =>
    x && x.country !== '*' ? (
      <>
        <span className="entry-name">
          {flag(x.country)} {x.name}
        </span>{' '}
        <b>{pct(x.p)}</b>
      </>
    ) : (
      'Unknown'
    );
  return (
    <dl className="entry">
      <div>
        <dt>From</dt>
        <dd>{place(o)}</dd>
      </div>
      <div className="place">
        <dt>Now in</dt>
        <dd>{place(l)}</dd>
      </div>
      <div className={alert ? 'alert' : ''}>
        <dt>Network</dt>
        <dd>
          {n ? (
            <>
              <span className="entry-name">{NET_SHORT[n.type] || n.type}</span> <b>VPN {pct(anon)}</b>
            </>
          ) : (
            'No IP'
          )}
        </dd>
      </div>
    </dl>
  );
}

/** A pocket copy of the stamp that follows you down the page. */
export function MiniVerdict({ result, show, onJump }) {
  const top = result.candidates[0];
  const alt = result.ask ? result.options[1] : null;
  return (
    <button type="button" className={`ribbon${show ? ' show' : ''}`} onClick={onJump} tabIndex={show ? 0 : -1} aria-hidden={!show} title="Back to the verdict">
      <span className={`ribbon-stamp${result.ask ? ' ask' : ''}`}>{result.bot ? 'Bot' : result.ask ? 'Ask' : 'Auto'}</span>
      <b lang={result.bot ? undefined : top?.tag}>{result.bot ? 'Default' : top?.label}</b>
      <code>{pct(result.confidence)}</code>
      {alt ? (
        <span className="ribbon-alt">
          or <span lang={alt.tag}>{alt.label}</span>
        </span>
      ) : null}
      <span className="ribbon-up" aria-hidden="true">
        ↑
      </span>
    </button>
  );
}

export function WhoWhere({ result }) {
  return (
    <div className="ww">
      <div>
        <h4>From</h4>
        {result.origin.slice(0, 4).map((o) => (
          <div key={o.country} className="ww-row">
            <span>
              {flag(o.country)} {o.name}
            </span>
            <span className="ww-p">{pct(o.p)}</span>
          </div>
        ))}
      </div>
      <div>
        <h4>Right now in</h4>
        {result.location.slice(0, 4).filter((o) => o.p >= 0.01).map((o) => (
          <div key={o.country} className="ww-row place">
            <span>
              {flag(o.country)} {o.name}
            </span>
            <span className="ww-p">{pct(o.p)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const NET_LABEL = { residential: 'Home broadband', mobile: 'Mobile carrier', datacenter: 'Datacenter', vpn: 'VPN', tor: 'Tor exit', relay: 'Privacy relay', satellite: 'Satellite', unknown: 'Unknown' };

export function NetworkCard({ result }) {
  const n = result.network;
  if (!n) return <p className="muted">No IP evidence, so the verdict leans on languages, keyboard and clock.</p>;
  const anon = n.anonymized ?? 0;
  const alert = anon >= 0.5 || n.mismatch;
  return (
    <div className={`net${alert ? ' alert' : ''}`}>
      <div className="net-top">
        <span className="net-type">{NET_LABEL[n.type] || n.type}</span>
        <span className="net-ip">
          {flag(n.country)} {n.country || '—'}
          {n.asn ? ` · AS${n.asn}` : ''}
        </span>
      </div>
      <div className="meter" aria-label={`VPN or proxy probability ${pct(anon)}`}>
        <span style={{ width: pct(anon) }} />
      </div>
      <p className="net-cap">
        VPN / proxy probability <b>{pct(anon)}</b>
        {n.mismatch ? ' · clock and IP disagree' : ''}
      </p>
      {n.reasons.length ? (
        <ul className="net-reasons">
          {n.reasons.slice(0, 4).map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      ) : null}
      {n.providers && n.providers.length ? (
        <table className="prov">
          <tbody>
            {n.providers.map((p) => (
              <tr key={p.id} className={p.ok ? '' : 'fail'}>
                <td>{p.id}</td>
                <td>{p.ok ? p.country || '·' : p.error}</td>
                <td>{p.ms} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

export function ChooserPreview({ result }) {
  const [picked, setPicked] = useState(null);
  const prompt = result.prompt;
  if (!prompt) {
    return (
      <div className="device quiet">
        <p className="device-msg">
          {result.bot ? (
            'Crawler: served the default, no popup, no redirect.'
          ) : (
            <>
              Sure enough to skip the question: the page simply opens in <b lang={result.language}>{result.candidates[0]?.label}</b>.
            </>
          )}
        </p>
      </div>
    );
  }
  const others = result.candidates.length > prompt.options.length;
  return (
    <div className="device">
      <div className="device-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>your-site.com</span>
      </div>
      <div className="pop" lang={prompt.lang} dir={prompt.dir}>
        <h5>{prompt.title}</h5>
        <p>{prompt.subtitle}</p>
        {prompt.options.map((o, i) => (
          <button key={o.tag} type="button" lang={o.tag} dir={o.dir} className={`pop-opt${i === 0 ? ' lead' : ''}${picked === o.tag ? ' picked' : ''}`} onClick={() => setPicked(o.tag)}>
            <span>{o.label}</span>
            <small aria-hidden="true">{i === 0 ? '↵' : ''}</small>
          </button>
        ))}
        <div className="pop-row">
          <label className="pop-rem">
            <input type="checkbox" defaultChecked /> {prompt.remember}
          </label>
          {others ? <span className="pop-more">{prompt.other}</span> : null}
        </div>
      </div>
      <div className="device-foot">
        <button type="button" className="ghost-btn" onClick={() => showPrompt(result, { accent: 'oklch(0.47 0.19 292)', onChoose: (t) => setPicked(t), font: '"Bitter", Georgia, serif' })}>
          Open the real popup
        </button>
        {picked ? (
          <span className="muted small">
            Picked <code>{picked}</code>. In production that choice is remembered and beats every clue next time.
          </span>
        ) : null}
      </div>
    </div>
  );
}

const KIND_ICON = { lang: '文', kbd: '⌨︎', layoutMap: '⌗', region: '⌖', tz: '◷', ip: '⌁', app: '▣', ref: '↩', intl: 'Aa', policy: '⚖', network: '⌁', privacy: '◐', bot: '⚙' };
const KIND_NAME = { lang: 'Browser', kbd: 'Keyboard', layoutMap: 'Layout map', region: 'Regional tag', tz: 'Clock', ip: 'IP', app: 'App', ref: 'Referrer', intl: 'UI language', policy: 'Human rule', network: 'Network', privacy: 'Privacy', bot: 'Bot' };

export function DeductionLog({ result }) {
  const rows = result.reasons;
  if (!rows.length) return <p className="muted">Not much to go on, so the prior (who is online, where) carries the verdict.</p>;
  return (
    <ol className="log">
      {rows.map((r, i) => (
        <li key={i} className={`log-${r.kind}${r.agrees === false ? ' against' : ''}${r.geoip ? ' geoip' : ''}`}>
          <span className="log-kind">
            <span aria-hidden="true">{KIND_ICON[r.kind] || '•'}</span> {KIND_NAME[r.kind] || r.kind}
          </span>
          <span className="log-text">{r.text}</span>
        </li>
      ))}
    </ol>
  );
}

// Print values the way a person would type them in JS: single quotes, short arrays inline.
function js(v, indent = '') {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (typeof v !== 'object') return String(v);
  if (Array.isArray(v)) {
    const items = v.map((x) => js(x, indent + '  '));
    const flat = `[${items.join(', ')}]`;
    if (flat.length + indent.length <= 76) return flat;
    const lines = [];
    let line = '';
    for (const it of items) {
      if (line && (indent + line + it).length > 72) {
        lines.push(line.trimEnd());
        line = '';
      }
      line += `${it}, `;
    }
    if (line) lines.push(line.trimEnd());
    return `[\n${lines.map((l) => `${indent}  ${l}`).join('\n')}\n${indent}]`;
  }
  const keys = Object.keys(v).filter((k) => v[k] !== undefined && v[k] !== null);
  const key = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`);
  if (indent) return `{ ${keys.map((k) => `${key(k)}: ${js(v[k], indent)}`).join(', ')} }`;
  return `{\n${keys.map((k) => `  ${key(k)}: ${js(v[k], '  ')},`).join('\n')}\n}`;
}

export function CodeSnippet({ signals, site, threshold }) {
  const code = useMemo(() => {
    const s = js({
      languages: signals.languages || [],
      layouts: [...new Set((signals.layouts || []).map((l) => (typeof l === 'string' ? l : l.keys && l.keys[0])).filter(Boolean))],
      timezone: signals.timezone,
      ip: signals.ip,
    });
    const o = js({ supported: site, ...(threshold !== 0.8 ? { policy: { autoThreshold: threshold } } : {}) });
    return `import { analyze, showPrompt } from 'sherlang';\n\nconst r = analyze(${s}, ${o});\n\nif (r.ask) showPrompt(r);\nelse setLanguage(r.language);`;
  }, [signals, site, threshold]);
  const [copied, setCopied] = useState(false);
  return (
    <div className="code">
      <button
        type="button"
        className="ghost-btn"
        onClick={() => {
          navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
          setTimeout(() => setCopied(false), 1400);
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function mrzField(s, n) {
  return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '<').padEnd(n, '<').slice(0, n);
}

export function MRZ({ result }) {
  const top = result.candidates[0];
  const alt = result.options[1] || result.candidates[1];
  const o = result.origin[0];
  const l = result.location[0];
  const n = result.network;
  const line1 = `P<${mrzField(top?.tag.replace(/-/g, ''), 7)}${mrzField(Math.round((top?.p || 0) * 100), 3)}<${mrzField(alt?.tag.replace(/-/g, ''), 7)}${mrzField(Math.round((alt?.p || 0) * 100), 3)}<<SHERLANG<VERDICT`;
  const line2 = `FROM${mrzField(o?.country, 2)}${mrzField(Math.round((o?.p || 0) * 100), 3)}<IN${mrzField(l?.country === '*' ? 'XX' : l?.country, 2)}${mrzField(Math.round((l?.p || 0) * 100), 3)}<NET${mrzField(n?.type || 'NONE', 11)}<VPN${mrzField(Math.round((n?.anonymized || 0) * 100), 3)}<${result.ask ? 'ASK' : 'AUTO'}`;
  return (
    <div className="mrz" role="img" aria-label="Machine-readable verdict">
      <div className="mrz-lines">
        <span>{mrzField(line1, 44)}</span>
        <span>{mrzField(line2, 44)}</span>
      </div>
    </div>
  );
}
