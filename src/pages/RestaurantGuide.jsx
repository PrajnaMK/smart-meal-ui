import { useState, useEffect } from 'react'
import { getGuide, getCuisines } from '../api/restaurant'

export default function RestaurantGuide() {
  const [cuisines, setCuisines] = useState([])
  const [selected, setSelected] = useState('')
  const [guide, setGuide] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => { getCuisines().then(setCuisines) }, [])

  const load = async (cuisine) => {
    setSelected(cuisine); setLoading(true); setGuide(null)
    try { setGuide(await getGuide(cuisine)) }
    finally { setLoading(false) }
  }

  const icons = { korean: '🇰🇷', japanese: '🇯🇵', thai: '🇹🇭', western: '🍔', indian: '🇮🇳' }

  return (
    <div className="page">
      <h1 className="page-title">Restaurant Intelligence</h1>
      <p className="page-subtitle">Smart ordering strategies by cuisine — make the best choice when eating out</p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
        {cuisines.map(c => (
          <button key={c} onClick={() => load(c)}
            style={{
              padding: '10px 20px', borderRadius: 24, border: '1px solid',
              borderColor: selected === c ? 'var(--accent)' : 'var(--border)',
              background: selected === c ? 'var(--accent-dim)' : 'var(--surface2)',
              color: selected === c ? 'var(--accent)' : 'var(--text)',
              cursor: 'pointer', fontWeight: 500, fontSize: 14,
              textTransform: 'capitalize',
            }}>
            {icons[c] || '🍽️'} {c}
          </button>
        ))}
      </div>

      {loading && <div className="spinner" />}

      {guide && (
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>{guide.cuisine} Cuisine Guide</h2>
          <div className="grid-3" style={{ marginBottom: 20 }}>
            {/* Best choices */}
            <div className="card" style={{ borderColor: 'var(--accent)' }}>
              <h3 style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>✅ Best Choices</h3>
              {guide.best.map((item, i) => (
                <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: i < guide.best.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{item.description}</div>
                  <span className="badge badge-green">{item.macroHint}</span>
                </div>
              ))}
            </div>
            {/* Okay choices */}
            <div className="card" style={{ borderColor: 'var(--warning)' }}>
              <h3 style={{ color: 'var(--warning)', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>⚠️ Okay (Modified)</h3>
              {guide.okay.map((item, i) => (
                <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: i < guide.okay.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{item.description}</div>
                  <span className="badge badge-yellow">{item.macroHint}</span>
                </div>
              ))}
            </div>
            {/* Avoid */}
            <div className="card" style={{ borderColor: 'var(--danger)' }}>
              <h3 style={{ color: 'var(--danger)', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>❌ Avoid</h3>
              {guide.avoid.map((item, i) => (
                <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: i < guide.avoid.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{item.description}</div>
                  <span className="badge badge-red">{item.macroHint}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Tips */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>💡 Ordering Tips</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {guide.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>→</span>
                  {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!selected && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🗺️</div>
          <p>Select a cuisine above to get smart ordering recommendations</p>
        </div>
      )}
    </div>
  )
}
