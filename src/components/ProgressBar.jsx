export default function ProgressBar({ value, color = 'var(--accent)', height = 8 }) {
  return (
    <div style={{ background: 'var(--border)', borderRadius: height / 2, overflow: 'hidden', height }}>
      <div style={{
        height: '100%',
        width: `${Math.min(value, 100)}%`,
        background: color,
        borderRadius: height / 2,
        transition: 'width 0.5s ease',
      }} />
    </div>
  )
}
