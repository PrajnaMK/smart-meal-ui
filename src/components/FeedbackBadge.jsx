export default function FeedbackBadge({ feedback }) {
  if (!feedback) return null

  const parts = feedback.split(' | ')

  const getStyle = (text) => {
    const t = text.toLowerCase()
    if (t.includes('excellent') || t.includes('high protein') || t.includes('well-balanced') || t.includes('keep'))
      return { bg: 'var(--accent-dim)', color: 'var(--accent)', icon: '✅' }
    if (t.includes('low') || t.includes('below') || t.includes('avoid') || t.includes('fried'))
      return { bg: '#1e1b4b', color: 'var(--accent2)', icon: '💡' }
    if (t.includes('high fat') || t.includes('carb-heavy') || t.includes('stacking') || t.includes('surplus'))
      return { bg: '#451a03', color: 'var(--warning)', icon: '⚠️' }
    return { bg: 'var(--surface)', color: 'var(--text-dim)', icon: '→' }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {parts.map((part, i) => {
        const style = getStyle(part)
        return (
          <div key={i} style={{
            background: style.bg, color: style.color,
            padding: '5px 10px', borderRadius: 6,
            fontSize: 12, fontWeight: 500,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span>{style.icon}</span> {part}
          </div>
        )
      })}
    </div>
  )
}
