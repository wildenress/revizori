import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Dashboard from './Dashboard'
import './App.css'

const LIVE_ALERTS = [
  { id: 1, city: 'Bratislava', line: '32', stop: 'Šafárikovo nám.', dir: 'smer Dúbravka', ago: '2 min', confirms: 8, hot: true },
  { id: 2, city: 'Bratislava', line: 'Tram 4', stop: 'Hlavná stanica', dir: 'smer Karlova Ves', ago: '7 min', confirms: 3, hot: false },
  { id: 3, city: 'Košice', line: '28', stop: 'Námestie osloboditeľov', dir: 'smer Sídlisko KVP', ago: '12 min', confirms: 5, hot: false },
  { id: 4, city: 'Bratislava', line: 'Trolej 205', stop: 'Trnavské mýto', dir: 'smer Rača', ago: '18 min', confirms: 2, hot: false },
  { id: 5, city: 'Žilina', line: '6', stop: 'Hliny', dir: 'smer Vlčince', ago: '24 min', confirms: 4, hot: false },
]

function useCountUp(target, duration = 1400) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setValue(target); clearInterval(timer) }
      else setValue(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return value
}

function StatCard({ value, label, sub }) {
  const count = useCountUp(typeof value === 'number' ? value : 0)
  return (
    <div className="fa-stat">
      <div className="fa-stat-val">
        {typeof value === 'number' ? count.toLocaleString('sk') : value}
      </div>
      <div className="fa-stat-label">{label}</div>
      {sub && <div className="fa-stat-sub">{sub}</div>}
    </div>
  )
}

function AlertRow({ alert }) {
  return (
    <div className={`alert-row ${alert.hot ? 'alert-row-hot' : ''}`}>
      <div className="alert-row-left">
        <div className={`alert-line-badge ${alert.hot ? 'badge-hot' : ''}`}>{alert.line}</div>
        <div>
          <div className="alert-stop">{alert.stop}</div>
          <div className="alert-meta">{alert.city} · {alert.dir}</div>
        </div>
      </div>
      <div className="alert-row-right">
        <div className="alert-confirms">✓ {alert.confirms}</div>
        <div className="alert-ago">{alert.ago}</div>
      </div>
    </div>
  )
}

function PricingCard({ name, price, period, features, cta, highlight }) {
  return (
    <div className={`pricing-card ${highlight ? 'pricing-card-pro' : ''}`}>
      {highlight && <div className="pricing-badge">Najobľúbenejší</div>}
      <div className="pricing-name">{name}</div>
      <div className="pricing-price">
        {price === 0 ? <><span className="pricing-amount">Zadarmo</span></> : <>
          <span className="pricing-amount">{price} €</span>
          <span className="pricing-per">/ mesiac</span>
        </>}
      </div>
      {period && <div className="pricing-period">{period}</div>}
      <ul className="pricing-features">
        {features.map((f, i) => (
          <li key={i} className={f.no ? 'feat-no' : ''}>{f.no ? '✕' : '✓'} {f.text}</li>
        ))}
      </ul>
      <button className={`pricing-btn ${highlight ? 'pricing-btn-pro' : ''}`}>{cta}</button>
    </div>
  )
}

function AuthPage() {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  async function handleLogin(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
    if (error) setError(error.message)
    setLoading(false)
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name } }
    })
    if (error) setError(error.message)
    else setMessage('Skontroluj e-mail a potvrď registráciu.')
    setLoading(false)
  }

  return (
    <div className="page">
      <div className="bg">
        <div className="bg-grid" />
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
      </div>

      {/* TOP — hero + stats + live feed */}
      <div className="top-panel">
        <a href="#" className="logo">
          <div className="logo-mark">🚨</div>
          FAREALERT
        </a>

        <div className="hero">
          <div className="hero-tag">Komunita cestujúcich · Slovakia</div>
          <h1>Revízor na linke?<br /><em>Upozorni ostatných.</em></h1>
          <p>Nahláš revízora v MHD v reálnom čase. Komunita ti na oplátku povie, kde sa práve nachádzajú. Rýchlo, anonymne, zadarmo.</p>
        </div>

        {/* STATS */}
        <div className="fa-stats">
          <StatCard value={342} label="Hlásení dnes" sub="↑ 12% vs včera" />
          <StatCard value={18} label="Aktívnych línií" sub="v 4 mestách" />
          <StatCard value={4800} label="Používateľov" sub="a rastie" />
        </div>

        {/* LIVE FEED */}
        <div className="live-section">
          <div className="live-header">
            <div className="live-dot-wrap"><span className="live-dot" />LIVE hlásenia</div>
            <span className="live-count">5 aktívnych</span>
          </div>
          <div className="alert-feed">
            {LIVE_ALERTS.map(a => <AlertRow key={a.id} alert={a} />)}
          </div>
        </div>
      </div>

      {/* PRICING */}
      <div className="pricing-section">
        <div className="pricing-title">Jednoduchý cenník</div>
        <div className="pricing-sub">Začni zadarmo. Upgraduj keď chceš viac.</div>
        <div className="pricing-grid">
          <PricingCard
            name="BASIC"
            price={0}
            period="7 dní zadarmo, potom obmedzený prístup"
            cta="Začať zadarmo"
            features={[
              { text: 'Prezeranie live hlásení' },
              { text: '3 vlastné hlásenia denne' },
              { text: 'Potvrdenie cudzích hlásení' },
              { text: 'Push notifikácie', no: true },
              { text: 'História hlásení', no: true },
              { text: 'Prioritné upozornenia', no: true },
            ]}
          />
          <PricingCard
            name="PLUS"
            price={3.99}
            period="Pre aktívnych cestujúcich"
            cta="Vyskúšať PLUS"
            features={[
              { text: 'Prezeranie live hlásení' },
              { text: 'Neobmedzené vlastné hlásenia' },
              { text: 'Potvrdenie cudzích hlásení' },
              { text: 'Push notifikácie na obľúbené linky' },
              { text: 'História hlásení za 30 dní' },
              { text: 'Prioritné upozornenia', no: true },
            ]}
          />
          <PricingCard
            name="PRO"
            price={7.99}
            highlight
            cta="Vyskúšať PRO"
            features={[
              { text: 'Prezeranie live hlásení' },
              { text: 'Neobmedzené vlastné hlásenia' },
              { text: 'Potvrdenie cudzích hlásení' },
              { text: 'Push notifikácie v reálnom čase' },
              { text: 'Celá história hlásení' },
              { text: 'Prioritné upozornenia na tvoje linky' },
            ]}
          />
        </div>
      </div>

      {/* AUTH */}
      <div className="bottom-panel" id="auth">
        <div className="auth-box">
          <h2 className="auth-title">{tab === 'login' ? 'Vitaj späť' : 'Vytvor si účet'}</h2>
          <p className="auth-subtitle">
            {tab === 'login' ? 'Prihlás sa a sleduj live hlásenia.' : '7 dní zadarmo, bez karty.'}
          </p>

          <div className="tabs">
            <button className={`tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); setMessage('') }}>Prihlásenie</button>
            <button className={`tab ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); setError(''); setMessage('') }}>Registrácia</button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}

          <form onSubmit={tab === 'login' ? handleLogin : handleRegister}>
            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label">Meno</label>
                <input className="form-input" type="text" placeholder="Martin" value={form.name} onChange={update('name')} required />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <input className="form-input" type="email" placeholder="tvoj@email.sk" value={form.email} onChange={update('email')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Heslo</label>
              <input className="form-input" type="password" placeholder={tab === 'register' ? 'min. 6 znakov' : '••••••••'} value={form.password} onChange={update('password')} required />
              {tab === 'login' && <a href="#" className="forgot">Zabudol si heslo?</a>}
            </div>
            {tab === 'register' && (
              <div className="checkbox-row">
                <input type="checkbox" id="terms" required />
                <label htmlFor="terms">Súhlasím s <a href="#">podmienkami</a> a <a href="#">zásadami ochrany súkromia</a>.</label>
              </div>
            )}
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Načítava...' : tab === 'login' ? 'Prihlásiť sa' : 'Vytvoriť účet zadarmo'}
            </button>
          </form>

          <div className="auth-footer">
            Máš problém s prihlásením? <a href="#">Kontaktuj podporu</a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--navy)', color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}>
      Načítava...
    </div>
  )

  return user ? <Dashboard user={user} /> : <AuthPage />
}
