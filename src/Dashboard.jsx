import { useState, useEffect } from 'react'
import { supabase } from './supabase'

/* ---------- THEME CSS ---------- */
const THEME_VARS = {
  dark: `
    --bg: #0b1020;
    --bg-2: #0f1530;
    --panel: #141a36;
    --panel-2: #1a2145;
    --border: #222a54;
    --border-soft: #1e2648;
    --text: #e7ebff;
    --text-dim: #9aa3c7;
    --text-faint: #6a7299;
    --accent: #ff5a4a;
    --accent-2: #ff8464;
    --accent-soft: rgba(255,90,74,0.12);
    --ok: #4ade80;
    --warn: #f7b955;
    --bad: #ff5a4a;
    --cold: #60a5fa;
  `,
  light: `
    --bg: #f5f3ee;
    --bg-2: #ebe8df;
    --panel: #ffffff;
    --panel-2: #fbfaf5;
    --border: #e0dcd0;
    --border-soft: #eae6d9;
    --text: #1a1a20;
    --text-dim: #5a5a6b;
    --text-faint: #8a8a9a;
    --accent: #e6432f;
    --accent-2: #ff6a4a;
    --accent-soft: rgba(230,67,47,0.10);
    --ok: #16a34a;
    --warn: #d97706;
    --bad: #e6432f;
    --cold: #3b82f6;
  `,
}

/* ---------- MOCK DATA ---------- */
const LINES = [
  { n: '4',   type: 'tram',  color: '#ef4444' },
  { n: '9',   type: 'tram',  color: '#ef4444' },
  { n: '1',   type: 'tram',  color: '#ef4444' },
  { n: '3',   type: 'tram',  color: '#ef4444' },
  { n: '31',  type: 'bus',   color: '#22c55e' },
  { n: '50',  type: 'bus',   color: '#22c55e' },
  { n: '93',  type: 'bus',   color: '#22c55e' },
  { n: '201', type: 'trol',  color: '#3b82f6' },
  { n: '202', type: 'trol',  color: '#3b82f6' },
  { n: 'N55', type: 'night', color: '#a78bfa' },
]

const STOPS = [
  'Hlavná stanica', 'Trnavské mýto', 'Námestie SNP', 'Nový most', 'Šafárikovo námestie',
  'Patrónka', 'Ružinov', 'Rača', 'Petržalka', 'Karlova Ves', 'Račianske mýto', 'Zochova',
  'Blumentál', 'Americké námestie', 'Aupark', 'Polus', 'Dlhé diely', 'Slovanet',
]

const DIRS = {
  '4':   ['Zlaté piesky', 'Dúbravka'],
  '9':   ['Ružinov', 'Karlova Ves'],
  '1':   ['Hlavná stanica', 'Kamenné nám.'],
  '3':   ['Rača', 'Petržalka'],
  '31':  ['Patrónka', 'Cintorín Slávičie údolie'],
  '50':  ['Most SNP', 'Ovsište'],
  '93':  ['Hlavná stanica', 'Devín'],
  '201': ['Cintorín Vrakuňa', 'Žilinská'],
  '202': ['Gaštanový hájik', 'Hlavná stanica'],
  'N55': ['Hlavná stanica', 'Petržalka'],
}

const INITIAL_REPORTS = [
  { id: 1, line: '4',   stop: 'Námestie SNP',   dir: 'Dúbravka',                      count: 2, ago: 3,   heat: 14, cold: 1, me: false, note: 'civil, pri dverách', type: 'tram' },
  { id: 2, line: '93',  stop: 'Hlavná stanica',  dir: 'Devín',                         count: 1, ago: 8,   heat: 6,  cold: 0, me: false, note: 'uniforma',           type: 'bus'  },
  { id: 3, line: '9',   stop: 'Ružinov',         dir: 'Karlova Ves',                   count: 3, ago: 12,  heat: 9,  cold: 2, me: true,  note: '',                   type: 'tram' },
  { id: 4, line: '201', stop: 'Trnavské mýto',   dir: 'Žilinská',                      count: 2, ago: 22,  heat: 4,  cold: 3, me: false, note: 'kontrola pri výstupe', type: 'trol' },
  { id: 5, line: '50',  stop: 'Most SNP',        dir: 'Ovsište',                       count: 1, ago: 31,  heat: 2,  cold: 5, me: false, note: '',                   type: 'bus'  },
  { id: 6, line: '31',  stop: 'Patrónka',        dir: 'Cintorín Slávičie údolie',      count: 2, ago: 45,  heat: 1,  cold: 7, me: false, note: '',                   type: 'bus'  },
  { id: 7, line: 'N55', stop: 'Petržalka',       dir: 'Hlavná stanica',                count: 1, ago: 120, heat: 0,  cold: 9, me: false, note: 'starší report',       type: 'night' },
]

const FEED = [
  { id: 'f1', who: 'Peter K.',  initials: 'PK', color: '#ff7043', text: 'potvrdil hlásenie — linka 4, Námestie SNP',         ago: 'pred 2 min'  },
  { id: 'f2', who: 'Jana M.',   initials: 'JM', color: '#4ade80', text: 'pridala foto k hláseniu — linka 93, Hlavná stanica', ago: 'pred 6 min'  },
  { id: 'f3', who: 'Systém',    initials: '·',  color: '#60a5fa', text: '3 nové hlásenia v zóne Petržalka',                   ago: 'pred 14 min' },
  { id: 'f4', who: 'Lucia H.',  initials: 'LH', color: '#a78bfa', text: 'vyvrátila hlásenie — linka 50, Most SNP (čisté)',    ago: 'pred 28 min' },
  { id: 'f5', who: 'Martin T.', initials: 'MT', color: '#f472b6', text: 'získal +15 bodov za potvrdené hlásenie',             ago: 'pred 1 hod.' },
]

/* ---------- SVG ICONS ---------- */
function Icon({ name, size = 16, stroke = 1.8 }) {
  const c = 'currentColor'
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: c, strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (name) {
    case 'bell':          return <svg {...p}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>
    case 'plus':          return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>
    case 'dashboard':     return <svg {...p}><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
    case 'map':           return <svg {...p}><path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3Z"/><path d="M9 3v15M15 6v15"/></svg>
    case 'report':        return <svg {...p}><path d="M12 2 2 20h20L12 2Z"/><path d="M12 9v5M12 17v.1"/></svg>
    case 'star':          return <svg {...p}><path d="m12 3 2.8 6 6.6.6-5 4.4 1.5 6.5L12 17l-5.9 3.5 1.5-6.5-5-4.4 6.6-.6L12 3Z"/></svg>
    case 'chart':         return <svg {...p}><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>
    case 'history':       return <svg {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>
    case 'settings':      return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.2.5.7.9 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>
    case 'check':         return <svg {...p}><path d="M20 6 9 17l-5-5"/></svg>
    case 'x':             return <svg {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>
    case 'flame':         return <svg {...p}><path d="M12 2s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8Z"/></svg>
    case 'snow':          return <svg {...p}><path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/></svg>
    case 'tram':          return <svg {...p}><rect x="5" y="3" width="14" height="13" rx="2"/><path d="M3 21h18M8 16v3M16 16v3M9 7h6"/></svg>
    case 'bus':           return <svg {...p}><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2v1a1 1 0 0 1-2 0v-1H8v1a1 1 0 0 1-2 0v-1a2 2 0 0 1-2-2V6Z"/><path d="M4 11h16M8 15h.1M16 15h.1"/></svg>
    case 'trol':          return <svg {...p}><path d="M5 18V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11"/><path d="M3 21h18M8 18v2M16 18v2M10 3V1M14 3V1"/></svg>
    case 'night':         return <svg {...p}><path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z"/></svg>
    case 'search':        return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
    case 'pin':           return <svg {...p}><path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>
    case 'clock':         return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
    case 'arrow-right':   return <svg {...p}><path d="M5 12h14M13 5l7 7-7 7"/></svg>
    case 'users':         return <svg {...p}><path d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z"/><path d="M3 21a7 7 0 0 1 14 0"/></svg>
    case 'shield':        return <svg {...p}><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/></svg>
    case 'layers':        return <svg {...p}><path d="m12 2 10 6-10 6L2 8l10-6Z"/><path d="m2 14 10 6 10-6M2 11l10 6 10-6"/></svg>
    case 'sun':           return <svg {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>
    case 'moon':          return <svg {...p}><path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z"/></svg>
    case 'logout':        return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
    default:              return null
  }
}

function VehIcon({ type, size = 14 }) {
  const map = { tram: 'tram', bus: 'bus', trol: 'trol', night: 'night' }
  return <Icon name={map[type] || 'bus'} size={size} />
}

/* ---------- SHARED COMPONENTS ---------- */
function Card({ children, style, pad = 20, onClick }) {
  return (
    <div onClick={onClick} style={{ background: 'var(--panel)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: pad, ...style }}>
      {children}
    </div>
  )
}

function Kpi({ icon, label, value, sub, tone }) {
  return (
    <Card pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 6, minHeight: 92 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--panel-2)', color: tone || 'var(--accent)', display: 'grid', placeItems: 'center' }}>
          <Icon name={icon} size={16} />
        </div>
        {sub && <div style={{ fontSize: 11, padding: '3px 8px', borderRadius: 20, background: 'var(--accent-soft)', color: 'var(--accent)' }}>{sub}</div>}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{label}</div>
    </Card>
  )
}

function LineChip({ line, type, size = 26 }) {
  const typeColor = { tram: '#ef4444', bus: '#22c55e', trol: '#3b82f6', night: '#a78bfa' }[type] || '#888'
  return (
    <div style={{ width: size, height: size, borderRadius: 6, background: typeColor, color: '#fff', display: 'grid', placeItems: 'center', fontSize: size > 28 ? 13 : 11, fontWeight: 800, letterSpacing: 0, boxShadow: '0 1px 0 rgba(0,0,0,0.3) inset', flexShrink: 0 }}>
      {line}
    </div>
  )
}

function Freshness({ ago }) {
  const color = ago < 10 ? 'var(--bad)' : ago < 30 ? 'var(--warn)' : ago < 90 ? 'var(--text-dim)' : 'var(--text-faint)'
  return <span style={{ color, fontSize: 12, fontWeight: 600 }}>{ago < 60 ? `pred ${ago} min` : `pred ${Math.round(ago / 60)} h`}</span>
}

/* ---------- QUICK REPORT ---------- */
function QuickReport({ onSubmit, compact = false }) {
  const [line, setLine] = useState('')
  const [stop, setStop] = useState('')
  const [dir, setDir] = useState('')
  const [count, setCount] = useState(1)
  const dirs = DIRS[line] || []

  const submit = () => {
    if (!line || !stop) return
    const type = (LINES.find(l => l.n === line) || {}).type || 'bus'
    onSubmit({ line, stop, dir: dir || dirs[0] || '—', count, note: '', type })
    setLine(''); setStop(''); setDir(''); setCount(1)
  }

  return (
    <Card style={{ padding: compact ? 16 : 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
          <Icon name="report" size={15} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>Rýchle hlásenie</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 11, color: 'var(--text-faint)', fontFamily: 'monospace' }}>2 ŤAPY · ~5s</div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-faint)', marginBottom: 6 }}>1 · LINKA</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {LINES.map(l => (
            <button key={l.n} onClick={() => { setLine(l.n); setDir('') }}
              style={{
                width: 42, height: 32, borderRadius: 6,
                border: line === l.n ? '2px solid var(--text)' : '1px solid var(--border)',
                background: { tram: '#ef4444', bus: '#22c55e', trol: '#3b82f6', night: '#a78bfa' }[l.type],
                color: '#fff', fontWeight: 800, fontSize: 12,
                boxShadow: line === l.n ? '0 0 0 2px var(--bg), 0 0 0 4px var(--accent)' : 'none',
                cursor: 'pointer',
              }}>{l.n}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12, opacity: line ? 1 : 0.4, pointerEvents: line ? 'auto' : 'none' }}>
        <div style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-faint)', marginBottom: 6 }}>2 · ZASTÁVKA</div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}><Icon name="pin" size={14} /></div>
          <input value={stop} onChange={e => setStop(e.target.value)} placeholder="Začnite písať alebo vyberte…"
            style={{ width: '100%', background: 'var(--panel-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '10px 12px 10px 34px', borderRadius: 8, fontSize: 14, fontFamily: 'inherit' }} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {STOPS.slice(0, 6).map(s => (
            <button key={s} onClick={() => setStop(s)} style={{ padding: '5px 10px', borderRadius: 16, background: stop === s ? 'var(--accent-soft)' : 'var(--panel-2)', color: stop === s ? 'var(--accent)' : 'var(--text-dim)', border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>{s}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 10, marginBottom: 14, opacity: (line && stop) ? 1 : 0.4, pointerEvents: (line && stop) ? 'auto' : 'none' }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-faint)', marginBottom: 6 }}>SMER (volit.)</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(dirs.length ? dirs : ['—']).map(d => (
              <button key={d} onClick={() => setDir(d)} style={{ flex: 1, padding: '8px 10px', borderRadius: 8, background: dir === d ? 'var(--accent-soft)' : 'var(--panel-2)', border: '1px solid var(--border)', color: dir === d ? 'var(--accent)' : 'var(--text-dim)', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, cursor: 'pointer', fontFamily: 'inherit' }}>
                <Icon name="arrow-right" size={12} /> {d}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--text-faint)', marginBottom: 6 }}>POČET</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 8, padding: 4 }}>
            <button onClick={() => setCount(Math.max(1, count - 1))} style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--text-dim)', cursor: 'pointer', fontFamily: 'inherit' }}>−</button>
            <div style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: 16 }}>{count}</div>
            <button onClick={() => setCount(Math.min(9, count + 1))} style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--text-dim)', cursor: 'pointer', fontFamily: 'inherit' }}>+</button>
          </div>
        </div>
      </div>

      <button onClick={submit} disabled={!line || !stop} style={{
        width: '100%', padding: 12, borderRadius: 10, border: 0,
        background: (line && stop) ? 'var(--accent)' : 'var(--panel-2)',
        color: (line && stop) ? '#fff' : 'var(--text-faint)',
        fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        cursor: (line && stop) ? 'pointer' : 'default', fontFamily: 'inherit',
      }}>
        <Icon name="report" size={16} /> Odoslať anonymne · +10 bodov
      </button>
      <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-faint)', marginTop: 8 }}>
        Hlásenia sú anonymné. Tvoja GPS poloha sa neodosiela bez súhlasu.
      </div>
    </Card>
  )
}

/* ---------- MAP (SVG-based pseudo-map) ---------- */
function MapCanvas({ reports, focus, setFocus }) {
  const pins = reports.slice(0, 9).map(r => {
    const seed = (r.id * 97 + r.line.charCodeAt(0)) % 1000 / 1000
    return { ...r, x: (seed * 0.7 + 0.15) * 620, y: ((r.id * 53) % 1000 / 1000 * 0.7 + 0.15) * 380 }
  })
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 460, borderRadius: 14, overflow: 'hidden', background: 'linear-gradient(180deg, var(--panel-2), var(--panel))', border: '1px solid var(--border-soft)' }}>
      <svg viewBox="0 0 620 460" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--border-soft)" strokeWidth="0.5" />
          </pattern>
          <radialGradient id="heat" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#ff5a4a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ff5a4a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coldg" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="620" height="460" fill="url(#grid)" />
        <path d="M60 80 L200 50 L280 100 L230 200 L120 210 Z" fill="var(--panel-2)" stroke="var(--border)" opacity="0.8" />
        <path d="M280 100 L450 70 L520 160 L430 250 L320 230 L230 200 Z" fill="var(--panel-2)" stroke="var(--border)" opacity="0.6" />
        <path d="M150 260 L360 280 L420 380 L180 400 Z" fill="var(--panel-2)" stroke="var(--border)" opacity="0.7" />
        <path d="M0 300 Q 160 260 320 290 T 620 280 L 620 340 Q 320 360 160 330 T 0 360 Z" fill="#1e3a8a" opacity="0.45" />
        <text x="80" y="325" fill="var(--text-faint)" fontSize="10" fontFamily="monospace" letterSpacing="2">DUNAJ</text>
        {pins.filter(p => p.heat > p.cold).map(p => (
          <circle key={'h' + p.id} cx={p.x} cy={p.y} r={Math.min(70, 20 + p.heat * 3)} fill="url(#heat)" />
        ))}
        {pins.filter(p => p.cold > p.heat).map(p => (
          <circle key={'c' + p.id} cx={p.x} cy={p.y} r={30} fill="url(#coldg)" />
        ))}
        <path d="M60 80 Q 200 180 280 200 T 520 160" stroke="#ef4444" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M20 220 Q 180 200 340 260 T 620 240" stroke="#22c55e" strokeWidth="1.5" fill="none" opacity="0.5" />
        <path d="M140 40 Q 200 200 250 400" stroke="#3b82f6" strokeWidth="1.5" fill="none" opacity="0.45" />
        {pins.map(p => (
          <g key={p.id} transform={`translate(${p.x - 12},${p.y - 28})`} style={{ cursor: 'pointer' }} onClick={() => setFocus && setFocus(p)}>
            <path d="M12 0 C 5 0 0 5 0 12 C 0 22 12 28 12 28 C 12 28 24 22 24 12 C 24 5 19 0 12 0 Z" fill={focus && focus.id === p.id ? '#fff' : 'var(--accent)'} stroke="rgba(0,0,0,0.3)" />
            <circle cx="12" cy="12" r="7" fill="#fff" />
            <text x="12" y="15" textAnchor="middle" fontSize="8" fontWeight="800" fill={focus && focus.id === p.id ? 'var(--accent)' : '#000'}>{p.line}</text>
          </g>
        ))}
      </svg>
      <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
        {['Všetko', '🚊 Elek.', '🚌 Busy', 'Trolej', 'Nočné'].map((lbl, i) => (
          <button key={i} style={{ padding: '6px 10px', borderRadius: 8, background: i === 0 ? 'var(--accent)' : 'rgba(15,21,48,0.85)', color: i === 0 ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', fontSize: 12, backdropFilter: 'blur(6px)', cursor: 'pointer', fontFamily: 'inherit' }}>{lbl}</button>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
        <button style={{ padding: '6px 10px', borderRadius: 8, background: 'rgba(15,21,48,0.85)', color: 'var(--text-dim)', border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="layers" size={12} /> Heatmapa</button>
        <button style={{ padding: '6px 10px', borderRadius: 8, background: 'rgba(15,21,48,0.85)', color: 'var(--text-dim)', border: '1px solid var(--border)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Posledná hodina ▾</button>
      </div>
      <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(15,21,48,0.85)', border: '1px solid var(--border)', padding: '8px 12px', borderRadius: 10, fontSize: 11, color: 'var(--text-dim)', backdropFilter: 'blur(6px)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }} /> Potvrdené</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--cold)' }} /> Vyvrátené</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 6, borderRadius: 3, background: '#ef4444' }} /> Električka</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 6, borderRadius: 3, background: '#22c55e' }} /> Bus</span>
      </div>
      <div style={{ position: 'absolute', bottom: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button style={{ width: 32, height: 32, background: 'rgba(15,21,48,0.85)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-dim)', cursor: 'pointer', fontFamily: 'inherit', fontSize: 18 }}>＋</button>
        <button style={{ width: 32, height: 32, background: 'rgba(15,21,48,0.85)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-dim)', cursor: 'pointer', fontFamily: 'inherit', fontSize: 18 }}>−</button>
      </div>
    </div>
  )
}

/* ---------- REPORT ROW ---------- */
function ReportRow({ r, confirm, deny, onClick, focused, compact }) {
  return (
    <div onClick={onClick} style={{
      padding: compact ? '10px 12px' : '14px 14px', borderRadius: 10,
      border: '1px solid ' + (focused ? 'var(--accent)' : 'var(--border-soft)'),
      background: focused ? 'var(--accent-soft)' : 'var(--panel-2)',
      display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', marginBottom: 8,
    }}>
      <LineChip line={r.line} type={r.type} size={compact ? 28 : 34} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-dim)' }}><VehIcon type={r.type} /></span>
          <span>{r.stop}</span>
          <Icon name="arrow-right" size={12} />
          <span style={{ color: 'var(--text-dim)' }}>{r.dir}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--text-dim)', marginTop: 2, flexWrap: 'wrap' }}>
          <Freshness ago={r.ago} />
          <span>·</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="users" size={11} /> {r.count}× revízor</span>
          {r.note && <><span>·</span><span style={{ fontStyle: 'italic' }}>„{r.note}"</span></>}
          {r.me && <span style={{ padding: '1px 6px', borderRadius: 10, background: 'var(--accent-soft)', color: 'var(--accent)', fontWeight: 600, fontSize: 10 }}>MOJE</span>}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button onClick={e => { e.stopPropagation(); confirm(r.id) }} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: '#ff7b6b', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontFamily: 'inherit' }}>
          <Icon name="flame" size={12} /> {r.heat}
        </button>
        <button onClick={e => { e.stopPropagation(); deny(r.id) }} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: '#7fb3ff', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontFamily: 'inherit' }}>
          <Icon name="snow" size={12} /> {r.cold}
        </button>
      </div>
    </div>
  )
}

/* ---------- VARIANT A: MAP-FIRST ---------- */
function VariantA({ reports, addReport, confirm, deny }) {
  const [focus, setFocus] = useState(null)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          <Kpi icon="flame" label="Aktívnych hlásení" value="7" sub="+3 za hod." tone="#ff7b6b" />
          <Kpi icon="shield" label="Moja trasa dnes" value="Čistá" sub="0 hlásení" tone="var(--ok)" />
          <Kpi icon="star" label="Moje body" value="2 150" sub="+25 dnes" />
          <Kpi icon="chart" label="Presnosť" value="94 %" sub="top 10 %" />
        </div>

        <Card pad={0} style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--border-soft)' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Živá mapa Bratislavy</div>
            <span style={{ marginLeft: 10, fontSize: 11, color: 'var(--text-faint)', fontFamily: 'monospace' }}>{reports.length} HLÁSENÍ · {reports.filter(r => r.ago < 15).length} NOVÝCH</span>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ok)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)' }} /> LIVE
            </div>
          </div>
          <div style={{ height: 480, position: 'relative' }}>
            <MapCanvas reports={reports} focus={focus} setFocus={setFocus} />
          </div>
          {focus && (
            <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border-soft)', display: 'flex', alignItems: 'center', gap: 14, background: 'var(--panel-2)' }}>
              <LineChip line={focus.line} type={focus.type} size={38} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{focus.stop} → {focus.dir}</div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)' }}><Freshness ago={focus.ago} /> · {focus.count}× revízor {focus.note && '· ' + focus.note}</div>
              </div>
              <button onClick={() => confirm(focus.id)} style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(255,90,74,0.15)', color: '#ff7b6b', border: '1px solid rgba(255,90,74,0.4)', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontFamily: 'inherit' }}><Icon name="flame" size={13} /> Potvrdiť ({focus.heat})</button>
              <button onClick={() => deny(focus.id)} style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(96,165,250,0.12)', color: '#7fb3ff', border: '1px solid rgba(96,165,250,0.4)', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontFamily: 'inherit' }}><Icon name="snow" size={13} /> Čisté ({focus.cold})</button>
              <button onClick={() => setFocus(null)} style={{ width: 32, height: 32, borderRadius: 8, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-faint)', cursor: 'pointer', fontFamily: 'inherit', display: 'grid', placeItems: 'center' }}><Icon name="x" size={14} /></button>
            </div>
          )}
        </Card>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <QuickReport onSubmit={addReport} />
        <Card pad={0}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--border-soft)' }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>🔥 Horúce zóny</div>
            <div style={{ flex: 1 }} />
            <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>posledných 60 min</div>
          </div>
          <div style={{ padding: 12 }}>
            {reports.slice(0, 4).map(r => <ReportRow key={r.id} r={r} confirm={confirm} deny={deny} compact />)}
          </div>
        </Card>
        <Card pad={0}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-soft)', fontWeight: 700, fontSize: 14 }}>Aktivita komunity</div>
          <div style={{ padding: '8px 16px 12px' }}>
            {FEED.slice(0, 4).map(f => (
              <div key={f.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px dashed var(--border-soft)' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: f.color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{f.initials}</div>
                <div style={{ flex: 1, fontSize: 13 }}>
                  <div><b>{f.who}</b> <span style={{ color: 'var(--text-dim)' }}>{f.text}</span></div>
                  <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>{f.ago}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ---------- VARIANT B: FEED-FIRST ---------- */
function VariantB({ reports, addReport, confirm, deny }) {
  const [filter, setFilter] = useState('all')
  const filtered = reports.filter(r => {
    if (filter === 'all') return true
    if (filter === 'me') return r.me
    if (filter === 'new') return r.ago < 20
    return r.type === filter
  })

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 320px', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <QuickReport onSubmit={addReport} compact />
        <Card>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Moja reputácia</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>2 150</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>bodov</div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>Rank: Lovec · 340 do ďalšej úrovne</div>
          <div style={{ height: 6, background: 'var(--panel-2)', borderRadius: 10, overflow: 'hidden', marginTop: 10 }}>
            <div style={{ width: '68%', height: '100%', background: 'linear-gradient(90deg,var(--accent),var(--accent-2))' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
            <div><div style={{ fontSize: 20, fontWeight: 700 }}>38</div><div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Hlásenia</div></div>
            <div><div style={{ fontSize: 20, fontWeight: 700 }}>94 %</div><div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Presnosť</div></div>
            <div><div style={{ fontSize: 20, fontWeight: 700 }}>127</div><div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Potvrdené</div></div>
            <div><div style={{ fontSize: 20, fontWeight: 700 }}>12</div><div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Dní v rade</div></div>
          </div>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Moje sledované linky</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['4', '9', '93', '201'].map(n => {
              const l = LINES.find(x => x.n === n)
              return <LineChip key={n} line={n} type={l.type} size={30} />
            })}
            <button style={{ width: 30, height: 30, borderRadius: 6, border: '1px dashed var(--border)', background: 'transparent', color: 'var(--text-faint)', cursor: 'pointer', fontFamily: 'inherit' }}>+</button>
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-dim)' }}>Notifikácie zapnuté pre tieto linky.</div>
        </Card>
      </div>

      <Card pad={0}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-soft)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Živý feed hlásení</div>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ok)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)' }} /> Auto-refresh 15s
          </div>
        </div>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-soft)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { k: 'all',  label: 'Všetko',       count: reports.length },
            { k: 'new',  label: 'Nové (<20min)', count: reports.filter(r => r.ago < 20).length },
            { k: 'tram', label: 'Električky',    count: reports.filter(r => r.type === 'tram').length },
            { k: 'bus',  label: 'Busy',          count: reports.filter(r => r.type === 'bus').length },
            { k: 'trol', label: 'Trolejbusy',    count: reports.filter(r => r.type === 'trol').length },
            { k: 'me',   label: 'Moje' },
          ].map(f => (
            <button key={f.k} onClick={() => setFilter(f.k)} style={{
              padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              background: filter === f.k ? 'var(--accent)' : 'var(--panel-2)',
              color: filter === f.k ? '#fff' : 'var(--text-dim)',
              border: '1px solid ' + (filter === f.k ? 'var(--accent)' : 'var(--border)'),
              display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontFamily: 'inherit',
            }}>{f.label} {f.count !== undefined && <span style={{ opacity: 0.6 }}>{f.count}</span>}</button>
          ))}
        </div>
        <div style={{ padding: 14, maxHeight: 720, overflowY: 'auto' }}>
          {filtered.length === 0 && <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-faint)' }}>Žiadne hlásenia pre tento filter 🎉</div>}
          {filtered.map(r => <ReportRow key={r.id} r={r} confirm={confirm} deny={deny} />)}
        </div>
      </Card>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Rizikové hodiny · dnes</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 90 }}>
            {[1, 2, 1, 0, 0, 0, 1, 2, 5, 8, 9, 7, 4, 3, 4, 6, 8, 9, 7, 5, 3, 2, 2, 1].map((v, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '100%', height: (v / 9 * 80) + 'px', background: v >= 7 ? 'var(--accent)' : v >= 4 ? 'var(--warn)' : 'var(--border)', borderRadius: 2 }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: 'var(--text-faint)', fontFamily: 'monospace' }}>
            <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
          </div>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Najčastejšie linky (7 dní)</div>
          {[
            { n: '4', type: 'tram', c: 42 }, { n: '93', type: 'bus', c: 31 }, { n: '9', type: 'tram', c: 28 },
            { n: '201', type: 'trol', c: 19 }, { n: '50', type: 'bus', c: 14 },
          ].map(l => (
            <div key={l.n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
              <LineChip line={l.n} type={l.type} size={26} />
              <div style={{ flex: 1, height: 6, background: 'var(--panel-2)', borderRadius: 10, overflow: 'hidden' }}>
                <div style={{ width: (l.c / 42 * 100) + '%', height: '100%', background: 'var(--accent)' }} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', width: 30, textAlign: 'right' }}>{l.c}</div>
            </div>
          ))}
        </Card>
        <Card pad={0}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-soft)', fontWeight: 700, fontSize: 14 }}>Aktivita</div>
          <div style={{ padding: '8px 16px 12px' }}>
            {FEED.map(f => (
              <div key={f.id} style={{ display: 'flex', gap: 10, padding: '8px 0' }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: f.color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{f.initials}</div>
                <div style={{ flex: 1, fontSize: 12 }}>
                  <div><b>{f.who}</b> <span style={{ color: 'var(--text-dim)' }}>{f.text}</span></div>
                  <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>{f.ago}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ---------- VARIANT C: QUICK-REPORT HERO ---------- */
function VariantC({ reports, addReport, confirm, deny }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card style={{ background: 'linear-gradient(135deg, rgba(255,90,74,0.18), rgba(255,132,100,0.06) 40%, var(--panel))', border: '1px solid rgba(255,90,74,0.35)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent)', color: '#fff', display: 'grid', placeItems: 'center' }}><Icon name="report" size={16} /></div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.01em' }}>Videl si revízora?</div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 16 }}>Pomôž komunite — 2 ťapy a si hotový. +10 bodov za každé potvrdené hlásenie.</div>
          <QuickReport onSubmit={addReport} />
        </Card>

        <Card pad={0}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-soft)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>📜 Moje posledné hlásenia</div>
            <div style={{ flex: 1 }} />
            <a href="#" style={{ fontSize: 12, color: 'var(--accent)' }}>Zobraziť všetky</a>
          </div>
          <div style={{ padding: 12 }}>
            {reports.filter(r => r.me).concat(reports.filter(r => !r.me).slice(0, 2)).map(r => (
              <ReportRow key={r.id} r={r} confirm={confirm} deny={deny} compact />
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Kpi icon="flame" label="Teraz aktívnych" value={reports.filter(r => r.ago < 30).length} sub="+3 za hod." tone="#ff7b6b" />
          <Kpi icon="star" label="Moje body" value="2 150" sub="+25 dnes" />
        </div>

        <Card pad={0} style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-soft)', display: 'flex', alignItems: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Čo sa deje práve teraz</div>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ok)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)' }} /> LIVE
            </div>
          </div>
          <div style={{ height: 260 }}>
            <MapCanvas reports={reports} focus={null} setFocus={() => {}} />
          </div>
        </Card>

        <Card>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>⚡ Blízko teba (Ružinov)</div>
          {reports.slice(0, 3).map(r => <ReportRow key={r.id} r={r} confirm={confirm} deny={deny} compact />)}
        </Card>

        <Card>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>🛡️ Skontroluj moju trasu</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input placeholder="Odkiaľ" defaultValue="Ružinov" style={{ flex: 1, background: 'var(--panel-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '10px 12px', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }} />
            <Icon name="arrow-right" size={14} />
            <input placeholder="Kam" defaultValue="Patrónka" style={{ flex: 1, background: 'var(--panel-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '10px 12px', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }} />
            <button style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--accent)', color: '#fff', border: 0, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>Skontrolovať</button>
          </div>
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', fontSize: 13, color: 'var(--ok)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="check" size={16} /> Trasa je čistá. Žiadne aktívne hlásenia za posledných 30 min.
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ---------- TOAST ---------- */
function Toast({ children }) {
  return (
    <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: 'var(--panel)', border: '1px solid var(--accent)', color: 'var(--text)', padding: '12px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, boxShadow: '0 12px 40px rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', gap: 8 }}>
      <Icon name="check" size={16} /> {children}
    </div>
  )
}

/* ---------- SIDEBAR ---------- */
function Sidebar({ onLogout, userName }) {
  const items = [
    { section: 'HLAVNÉ', entries: [
      { icon: 'dashboard', label: 'Prehľad', active: true },
      { icon: 'map', label: 'Živá mapa' },
      { icon: 'report', label: 'Nahlásiť' },
    ]},
    { section: 'MOJE', entries: [
      { icon: 'history', label: 'Moje hlásenia' },
      { icon: 'star', label: 'Reputácia', badge: '+215' },
      { icon: 'chart', label: 'Štatistiky' },
    ]},
    { section: 'ÚČET', entries: [
      { icon: 'settings', label: 'Nastavenia' },
    ]},
  ]

  return (
    <aside style={{ width: 240, minHeight: '100vh', background: 'var(--bg-2)', borderRight: '1px solid var(--border-soft)', padding: '20px 16px 0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 20px' }}>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent),var(--accent-2))', display: 'grid', placeItems: 'center', boxShadow: '0 4px 12px var(--accent-soft)', color: '#fff' }}>
          <Icon name="shield" size={18} />
        </div>
        <div style={{ fontWeight: 700, letterSpacing: '0.08em', fontSize: 13 }}>FARE ALERT</div>
      </div>

      {items.map((sec, i) => (
        <div key={i} style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.14em', color: 'var(--text-faint)', padding: '4px 8px 8px' }}>{sec.section}</div>
          {sec.entries.map((e, j) => (
            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 10px', borderRadius: 8, color: e.active ? 'var(--accent)' : 'var(--text-dim)', background: e.active ? 'var(--accent-soft)' : 'transparent', fontSize: 14, cursor: 'pointer', marginBottom: 2 }}>
              <Icon name={e.icon} size={17} />
              <span style={{ flex: 1 }}>{e.label}</span>
              {e.badge && <span style={{ fontSize: 11, background: 'var(--accent)', color: '#fff', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>{e.badge}</span>}
            </div>
          ))}
        </div>
      ))}

      <div style={{ flex: 1 }} />
      <div style={{ marginBottom: 16, padding: 12, background: 'var(--panel)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, border: '1px solid var(--border-soft)' }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
          {userName[0].toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userName}</div>
          <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>Lovec · 2 150 b</div>
        </div>
        <button onClick={onLogout} title="Odhlásiť" style={{ background: 'transparent', border: 0, color: 'var(--text-faint)', cursor: 'pointer', padding: 4, display: 'grid', placeItems: 'center' }}>
          <Icon name="logout" size={16} />
        </button>
      </div>
    </aside>
  )
}

/* ---------- TOP BAR ---------- */
function TopBar({ variant, setVariant, theme, setTheme, userName }) {
  const variants = [
    { k: 'A', label: 'Mapa' },
    { k: 'B', label: 'Feed' },
    { k: 'C', label: 'Rýchle hlásenie' },
  ]
  return (
    <header style={{ padding: '22px 32px 10px', display: 'flex', alignItems: 'center', gap: 20, borderBottom: '1px solid var(--border-soft)', background: 'var(--bg)' }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-0.01em' }}>Dobrý deň, {userName} 👋</h1>
        <div style={{ color: 'var(--text-dim)', fontSize: 13, marginTop: 4 }}>
          Piatok 17. Apríla 2026 · Bratislava MHD ·{' '}
          <span style={{ color: 'var(--ok)' }}>● online 1 284 lovcov</span>
        </div>
      </div>

      <div style={{ display: 'inline-flex', background: 'var(--panel)', border: '1px solid var(--border-soft)', borderRadius: 10, padding: 3 }}>
        {variants.map(v => (
          <button key={v.k} onClick={() => setVariant(v.k)} style={{
            background: variant === v.k ? 'var(--accent)' : 'transparent',
            color: variant === v.k ? '#fff' : 'var(--text-dim)',
            border: 0, padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          }}>Varianta {v.k} · {v.label}</button>
        ))}
      </div>

      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Prepnúť tému"
        style={{ background: 'var(--panel)', border: '1px solid var(--border-soft)', color: 'var(--text-dim)', width: 40, height: 40, borderRadius: 10, display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
      </button>

      <button style={{ background: 'var(--panel)', border: '1px solid var(--border-soft)', color: 'var(--text-dim)', width: 40, height: 40, borderRadius: 10, display: 'grid', placeItems: 'center', position: 'relative', cursor: 'pointer' }}>
        <Icon name="bell" size={18} />
        <span style={{ position: 'absolute', top: 7, right: 9, width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
      </button>

      <button style={{ background: 'var(--accent)', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontFamily: 'inherit' }}>
        <Icon name="plus" size={16} /> Nahlásiť
      </button>
    </header>
  )
}

/* ---------- MAIN DASHBOARD ---------- */
export default function Dashboard({ user }) {
  const name = user.user_metadata?.full_name || user.email.split('@')[0]
  const [theme, setTheme] = useState('dark')
  const [variant, setVariant] = useState('C')
  const [reports, setReports] = useState(INITIAL_REPORTS)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const styleId = 'fare-alert-theme'
    let el = document.getElementById(styleId)
    if (!el) { el = document.createElement('style'); el.id = styleId; document.head.appendChild(el) }
    el.textContent = `:root { ${THEME_VARS[theme]} }`
    document.documentElement.style.background = theme === 'dark' ? '#0b1020' : '#f5f3ee'
  }, [theme])

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600) }

  const addReport = (r) => {
    const id = Math.max(...reports.map(x => x.id)) + 1
    setReports([{ ...r, id, ago: 0, heat: 1, cold: 0, me: true }, ...reports])
    showToast(`Nahlásené — linka ${r.line} @ ${r.stop}. +10 bodov`)
  }

  const confirmReport = (id) => {
    setReports(reports.map(r => r.id === id ? { ...r, heat: r.heat + 1 } : r))
    showToast('Potvrdené. +2 body')
  }

  const denyReport = (id) => {
    setReports(reports.map(r => r.id === id ? { ...r, cold: r.cold + 1 } : r))
    showToast('Označené ako čisté. +1 bod')
  }

  const handleLogout = () => supabase.auth.signOut()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', fontFamily: '"Inter","Helvetica Neue",Helvetica,Arial,sans-serif', WebkitFontSmoothing: 'antialiased' }}>
      <Sidebar onLogout={handleLogout} userName={name} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <TopBar variant={variant} setVariant={setVariant} theme={theme} setTheme={setTheme} userName={name} />
        <div style={{ padding: '24px 32px 48px', flex: 1, overflowX: 'auto' }}>
          {variant === 'A' && <VariantA reports={reports} addReport={addReport} confirm={confirmReport} deny={denyReport} />}
          {variant === 'B' && <VariantB reports={reports} addReport={addReport} confirm={confirmReport} deny={denyReport} />}
          {variant === 'C' && <VariantC reports={reports} addReport={addReport} confirm={confirmReport} deny={denyReport} />}
        </div>
      </div>
      {toast && <Toast>{toast}</Toast>}
    </div>
  )
}
