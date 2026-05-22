import { useState, useEffect } from 'react'
import { logWeight, getWeightHistory } from '../api/weight'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function WeightTracker() {
  const [history, setHistory] = useState([])
  const [form, setForm] = useState({ weightKg: '', notes: '', tags: [], date: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const load = () => getWeightHistory(30).then(setHistory).catch(console.error)
  useEffect(() => { load() }, [])

  const toggleTag = (t) => setForm(f => ({ ...f, tags: f.tags.includes(t) ? f.tags.filter(x => x !== t) : [...f.tags, t] }))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true); setSuccess('')
    try {
      await logWeight({ ...form, weightKg: +form.weightKg, date: form.date || undefined })
      setSuccess('Weight logged!')
      setForm({ weightKg: '', notes: '', tags: [], date: '' })
      load()
    } finally { setLoading(false) }
  }

  const chartData = history.map(h => ({
    date: new Date(h.date + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    weight: h.weightKg,
  }))

  const avgWeight = history.length ? (history.reduce((s, h) => s + h.weightKg, 0) / history.length).toFixed(1) : null
  const trend = history.length >= 2 ? (history[history.length - 1].weightKg - history[0].weightKg).toFixed(2) : null

  return (
    <div className="page">
      <h1 className="page-title">Weight Tracker</h1>
      <p className="page-subtitle">Daily weight log with water retention intelligence</p>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Log Today's Weight</h2>
          {success && <div className="success-msg">{success}</div>}
          <form onSubmit={handle}>
            <div className="form-group">
              <label className="label">Weight (kg)</label>
              <input className="input" type="number" step="0.1" placeholder="e.g. 58.3"
                value={form.weightKg} onChange={e => setForm({ ...form, weightKg: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="label">Date (optional)</label>
              <input className="input" type="date" value={form.date} max={new Date().toISOString().split('T')[0]}
                onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="label">Tags (for water retention explanation)</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['HIGH_SODIUM', 'ALCOHOL', 'HIGH_CARBS'].map(t => (
                  <button key={t} type="button" onClick={() => toggleTag(t)}
                    style={{
                      padding: '6px 14px', borderRadius: 16, border: '1px solid', fontSize: 12,
                      borderColor: form.tags.includes(t) ? 'var(--warning)' : 'var(--border)',
                      background: form.tags.includes(t) ? '#451a03' : 'var(--surface2)',
                      color: form.tags.includes(t) ? 'var(--warning)' : 'var(--text-muted)',
                      cursor: 'pointer',
                    }}>{t.replace('_', ' ')}</button>
                ))}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                Tag if yesterday was a high sodium/carb/alcohol day — we'll explain any weight spike
              </div>
            </div>
            <div className="form-group">
              <label className="label">Notes (optional)</label>
              <input className="input" type="text" placeholder="How are you feeling?"
                value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Saving...' : 'Log Weight'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>30-Day Stats</h2>
          {avgWeight && <div style={{ display: 'flex', gap: 24, marginBottom: 20 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{avgWeight}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>7-day avg (kg)</div>
            </div>
            {trend !== null && <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: +trend < 0 ? 'var(--accent)' : +trend > 0.5 ? 'var(--warning)' : 'var(--text)' }}>
                {+trend > 0 ? '+' : ''}{trend}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>30d trend (kg)</div>
            </div>}
          </div>}
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History table */}
      <div className="card">
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Recent Logs</h2>
        {!history.length ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>No weight logs yet</div>
        ) : [...history].reverse().slice(0, 14).map(log => (
          <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
            <span style={{ color: 'var(--text-muted)' }}>{log.date}</span>
            <span style={{ fontWeight: 700 }}>{log.weightKg} kg</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {log.tags?.map(t => <span key={t} className="badge badge-yellow" style={{ fontSize: 10 }}>{t}</span>)}
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{log.notes || ''}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
