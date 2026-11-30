import { useEffect, useMemo, useRef, useState } from 'react';
import { countryName } from './engine.js';
import {
  LANGUAGE_TAGS, tagLabel, tagKey, tagEnglish, KEYCAPS, QUICK_LANGS, CLOCK_PICKS, IP_PICKS, ORGS, NET_TYPES, BROWSERS, APPS, REFERRERS,
  COUNTRIES_SORTED, ZONES, SITE_LANGS, SITE_SETS, AUDIENCES,
} from './catalog.js';
import { mainZone, zoneOffset } from './sim.js';

export function Segmented({ value, options, onChange, label, small, grid }) {
  return (
    <div className={`seg${small ? ' seg-sm' : ''}${grid ? ' seg-grid' : ''}`} role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

/** One evidence field of the passport: closed it shows its value, open it is the editor. */
export function Fold({ id, icon, title, summary, hint, open, onToggle, children }) {
  const body = `fold-${id}`;
  return (
    <section className={`fold${open ? ' open' : ''}`}>
      <h3 className="fold-h">
        <button type="button" className="fold-head" aria-expanded={open} aria-controls={body} onClick={() => onToggle(id)}>
          <span className="fold-icon" aria-hidden="true">
            {icon}
          </span>
          <span className="fold-title">{title}</span>
          <span className="fold-sum">{open ? hint : summary}</span>
          <span className="fold-chev" aria-hidden="true" />
        </button>
      </h3>
      {open ? (
        <div className="fold-body" id={body}>
          {children}
        </div>
      ) : null}
    </section>
  );
}

/** Ordered browser languages: drag or ‹ to rank, × to drop, one click to add the usual ones. */
export function LanguageChips({ value, onChange, disabledFrom = null }) {
  const drag = useRef(null);
  const [over, setOver] = useState(null);
  const move = (from, to) => {
    if (from === null || from === to || to < 0 || to >= value.length) return;
    const next = value.slice();
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  const add = (t) => {
    if (t && !value.includes(t)) onChange([...value, t]);
  };
  const quick = QUICK_LANGS.filter((t) => !value.includes(t)).slice(0, 3);
  // Browsers pad the list (pl-PL, pl): name the language once, the tag says the rest.
  const named = new Set();
  return (
    <div className="langs">
      {value.length ? (
        <ol className="chips" aria-label="Browser languages, most preferred first">
          {value.map((tag, i) => (
            <li
              key={tag}
              className={`chip${disabledFrom !== null && i >= disabledFrom ? ' ghost' : ''}${over === i ? ' over' : ''}`}
              draggable
              onDragStart={(e) => {
                drag.current = i;
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(i);
              }}
              onDragLeave={() => setOver((o) => (o === i ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                move(drag.current, i);
                drag.current = null;
                setOver(null);
              }}
              onDragEnd={() => {
                drag.current = null;
                setOver(null);
              }}
              title={`${tagEnglish(tag)} · drag to reorder`}
            >
              <span className="chip-rank">{i + 1}</span>
              {named.has(tagKey(tag)) ? null : (
                <span className="chip-name" lang={tag}>
                  {named.add(tagKey(tag)) && tagLabel(tag)}
                </span>
              )}
              <code className="chip-tag">{tag}</code>
              <span className="chip-tools">
                <button type="button" className="chip-btn" disabled={i === 0} aria-label={`Move ${tagEnglish(tag)} up`} title="Move up" onClick={() => move(i, i - 1)}>
                  ‹
                </button>
                <button type="button" className="chip-btn x" aria-label={`Remove ${tagEnglish(tag)}`} title="Remove" onClick={() => onChange(value.filter((t) => t !== tag))}>
                  ×
                </button>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-note">None exposed. Only the keyboard, clock and IP to go on.</p>
      )}
      <div className="adds">
        {quick.map((t) => (
          <button key={t} type="button" className="add-pill" title={`Add ${tagEnglish(t)} (${t})`} onClick={() => add(t)}>
            <span aria-hidden="true">+</span> <span lang={t}>{tagLabel(t)}</span>
          </button>
        ))}
        <select className="add-pill" value="" onChange={(e) => add(e.target.value)} aria-label="Add another browser language">
          <option value="">+ other…</option>
          {LANGUAGE_TAGS.filter((t) => !value.includes(t)).map((t) => (
            <option key={t} value={t}>
              {tagLabel(t)} · {t}
            </option>
          ))}
        </select>
        {value.length ? (
          <button type="button" className="ghost-btn" onClick={() => onChange([])}>
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Keycaps: one distinctive letter per layout. */
export function Keycaps({ value, onChange, typed = [] }) {
  const typedKeys = new Set(typed.flatMap((o) => (o.keys.length === 1 ? o.keys : [])));
  return (
    <div className="caps" role="group" aria-label="Keyboard layouts">
      <span className="cap latin" title="A Latin layout is always there (passwords, URLs)">
        <b>Q</b>
        <small>en</small>
      </span>
      {KEYCAPS.map((k) => {
        const on = value.includes(k.key);
        return (
          <button
            key={k.key}
            type="button"
            className={`cap${on ? ' on' : ''}${typedKeys.has(k.key) ? ' typed' : ''}`}
            aria-pressed={on}
            title={`${k.english} layout`}
            onClick={() => onChange(on ? value.filter((x) => x !== k.key) : [...value, k.key])}
          >
            <b lang={k.key}>{k.cap}</b>
            <small>{k.key.replace('zh-', '')}</small>
          </button>
        );
      })}
    </div>
  );
}

const city = (z) => z.split('/').pop().replace(/_/g, ' ');

export function ClockField({ value, onChange, ipCountry }) {
  const match = mainZone(ipCountry);
  const off = zoneOffset(value);
  return (
    <div className="clock">
      <div className="clock-input">
        <input className="field" list="lab-zones" value={value} placeholder="Europe/Kyiv" spellCheck={false} onChange={(e) => onChange(e.target.value)} aria-label="Device timezone" />
        {off ? <span className="clock-off">{off}</span> : null}
      </div>
      <datalist id="lab-zones">
        {ZONES.map((z) => (
          <option key={z} value={z} />
        ))}
      </datalist>
      <div className="quick">
        {CLOCK_PICKS.map(([z, label]) => (
          <button key={z} type="button" className={`pill${value === z ? ' on' : ''}`} aria-pressed={value === z} onClick={() => onChange(z)}>
            {label}
          </button>
        ))}
        {match && match !== value ? (
          <button type="button" className="pill place" onClick={() => onChange(match)}>
            Same as IP · {city(match)}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function IpFields({ ip, onChange }) {
  const custom = ip.custom;
  return (
    <div className="form-rows">
      <div className="form-row">
        <span className="form-label">Country</span>
        <div className="form-ctl wrap">
          <div className="quick tight" role="group" aria-label="Common IP countries">
            {IP_PICKS.map((c) => (
              <button key={c} type="button" className={`pill code${ip.country === c ? ' on' : ''}`} aria-pressed={ip.country === c} title={countryName(c)} onClick={() => onChange({ country: c })}>
                {c}
              </button>
            ))}
          </div>
          <select className="field" value={ip.country} onChange={(e) => onChange({ country: e.target.value })} aria-label="IP country">
            <option value="">No IP evidence</option>
            {COUNTRIES_SORTED.map(([c, n]) => (
              <option key={c} value={c}>
                {n} · {c}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="form-row">
        <span className="form-label">Network</span>
        <select className="field" value={ip.org} onChange={(e) => onChange({ org: e.target.value })} aria-label="Network owner">
          {custom ? <option value="custom">{custom.label} · yours</option> : null}
          {ORGS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div className="form-row">
        <span className="form-label">Connection</span>
        <Segmented small grid label="Connection type" value={ip.type} onChange={(type) => onChange({ type })} options={NET_TYPES} />
      </div>
    </div>
  );
}

export function BrowserFields({ st, patch }) {
  const toggleApp = (id) => patch({ apps: st.apps.includes(id) ? st.apps.filter((a) => a !== id) : [...st.apps, id] });
  return (
    <div className="form-rows">
      <div className="form-row">
        <span className="form-label">Browser</span>
        <Segmented small label="Browser" value={st.browser} onChange={(browser) => patch({ browser })} options={BROWSERS} />
      </div>
      <div className="form-row">
        <span className="form-label">App</span>
        <div className="quick">
          {APPS.map(([id, label]) => (
            <button key={id} type="button" className={`pill${st.apps.includes(id) ? ' on' : ''}`} aria-pressed={st.apps.includes(id)} onClick={() => toggleApp(id)}>
              {label}
            </button>
          ))}
          <button type="button" className={`pill${st.bot ? ' on' : ''}`} aria-pressed={st.bot} onClick={() => patch({ bot: !st.bot })}>
            Crawler
          </button>
        </div>
      </div>
      <div className="form-row">
        <span className="form-label">Came from</span>
        <select className="field" value={st.referrer} onChange={(e) => patch({ referrer: e.target.value })} aria-label="Referrer">
          {REFERRERS.map((r) => (
            <option key={r} value={r}>
              {r || 'Typed the address'}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function TypingField({ value, onChange, typed, inputRef }) {
  const controlled = onChange ? { value, onChange: (e) => onChange(e.target.value) } : {};
  return (
    <>
      <textarea ref={inputRef} className="field type" rows={2} placeholder="привіт · съешь · zażółć · ㄅㄆㄇ" {...controlled} aria-label="Type anything" />
      {typed.length ? (
        <p className="typed">
          Seen:{' '}
          {typed.map((o) => (
            <code key={o.label}>{o.label}</code>
          ))}
        </p>
      ) : null}
    </>
  );
}

export function SiteLanguages({ all, value, onChange }) {
  return (
    <div className="site-langs" role="group" aria-label="Languages your site ships">
      {all.map((t) => {
        const on = value.includes(t);
        return (
          <button key={t} type="button" className={`pill${on ? ' on' : ''}`} aria-pressed={on} title={tagEnglish(t)} onClick={() => onChange(on ? value.filter((x) => x !== t) : [...value, t])}>
            <span lang={t}>{tagLabel(t)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Slider({ value, min, max, step, onChange, label, format }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{format ? format(value) : value}</output>
    </label>
  );
}

function MiniStamp({ v }) {
  if (!v) return null;
  return (
    <code className={`mini-stamp${v.ask ? ' ask' : ''}`} title={v.bot ? 'Crawler: default, no popup' : v.ask ? 'Would ask with a popup' : 'Would switch on its own'}>
      {v.bot ? 'bot' : `${v.tag} ${v.pct}`}
    </code>
  );
}

/** The case file: ‹ › steps through every traveller, the middle opens them all, grouped. */
export function CasePicker({ presets, groups, current, index, dirty, onPick, onStep, onBlank, onDevice, verdictFor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    ref.current?.querySelector('.case-item.on, .case-item')?.focus();
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const verdicts = useMemo(() => (open ? new Map(presets.map((p) => [p.id, verdictFor(p)])) : null), [open, presets, verdictFor]);
  const pick = (fn) => {
    fn();
    setOpen(false);
  };
  return (
    <div className="case-nav" ref={ref}>
      <button type="button" className="case-step" aria-label="Previous case" title="Previous case (←)" onClick={() => onStep(-1)}>
        ‹
      </button>
      <button type="button" className={`case-btn${open ? ' on' : ''}`} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <small>
          {index >= 0 ? `Case ${String(index + 1).padStart(2, '0')} of ${presets.length}` : 'Custom case'}
          {dirty ? ' · edited' : ''}
        </small>
        <b>{current.title}</b>
        <span className="case-caret" aria-hidden="true" />
      </button>
      <button type="button" className="case-step" aria-label="Next case" title="Next case (→)" onClick={() => onStep(1)}>
        ›
      </button>
      {open ? (
        <div className="case-menu" role="dialog" aria-label="Case files">
          <div className="case-groups">
            {groups.map(([g, label]) => (
              <div key={g} className="case-group">
                <h4>{label}</h4>
                {presets
                  .filter((p) => p.group === g)
                  .map((p) => (
                    <button key={p.id} type="button" className={`case-item${p.id === current.id ? ' on' : ''}`} onClick={() => pick(() => onPick(p))}>
                      <b>{p.title}</b>
                      <MiniStamp v={verdicts?.get(p.id)} />
                      <small>{p.note}</small>
                    </button>
                  ))}
              </div>
            ))}
          </div>
          <div className="case-foot">
            <button type="button" className="pill" onClick={() => pick(onBlank)}>
              Blank traveller
            </button>
            <button type="button" className="pill" onClick={() => pick(onDevice)}>
              Start from my device
            </button>
            <span className="muted small">← → step through cases from anywhere on the page</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SitePanel({ site, onSite, audienceId, onAudience, threshold, onThreshold, onClose }) {
  const preset = SITE_SETS.find(([, , list]) => list.length === site.length && list.every((t) => site.includes(t)));
  return (
    <section className="site-panel" aria-label="Your site">
      <div className="site-main">
        <div className="site-head">
          <h3>Languages your site ships</h3>
          <Segmented small label="Language sets" value={preset ? preset[0] : ''} onChange={(id) => onSite(SITE_SETS.find((s) => s[0] === id)[2])} options={SITE_SETS.map(([id, label]) => [id, label])} />
        </div>
        <SiteLanguages all={SITE_LANGS} value={site} onChange={onSite} />
      </div>
      <div className="site-side">
        <h3>Who visits</h3>
        <div className="quick">
          {AUDIENCES.map(([id, label]) => (
            <button key={id} type="button" className={`pill${audienceId === id ? ' on' : ''}`} aria-pressed={audienceId === id} onClick={() => onAudience(id)}>
              {label}
            </button>
          ))}
        </div>
        <h3>Switch without asking</h3>
        <Slider label="when sure above" min={0.5} max={0.95} step={0.05} value={threshold} onChange={onThreshold} format={(v) => `${Math.round(v * 100)}%`} />
        <p className="ev-hint">Below that, the visitor gets a small popup with the two likeliest languages.</p>
        <button type="button" className="site-done" onClick={onClose}>
          Done
        </button>
      </div>
    </section>
  );
}

export function Tabs({ value, onChange, tabs, label }) {
  const refs = useRef({});
  const onKey = (e, i) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length][0];
    onChange(next);
    refs.current[next]?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map(([id, text, badge], i) => (
        <button
          key={id}
          ref={(el) => {
            refs.current[id] = el;
          }}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-selected={value === id}
          aria-controls={`panel-${id}`}
          tabIndex={value === id ? 0 : -1}
          className="tab"
          onClick={() => onChange(id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {text}
          {badge === '!' ? <span className="tab-badge alert" title="Looks like a VPN or proxy" /> : badge ? <span className="tab-badge">{badge}</span> : null}
        </button>
      ))}
    </div>
  );
}
