import { useState, useEffect } from 'react'
import { getWeekly } from '../api/dashboard'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function WeeklySummary() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getWeekly().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><div className="spinner" /></div>

  const chartData = data ? Object.entries(data.dailyCalories).map(([date, cals]) => ({
    day: new Date(date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' }),
    calories: cals,
  })) : []

  return (
    <div className="page">
      <h1 className="page-title">Weekly Summary</h1>
      <p className="page-subtitle">Last 7 days — patterns, progress, and insights</p>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--accent)' }}>{data?.deficitDays}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Deficit Days</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: data?.surplusDays > 2 ? 'var(--danger)' : 'var(--text)' }}>{data?.surplusDays}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Surplus Days</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 36, fontWeight: 800 }}>{data?.avgDailyCalories}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Avg Daily kcal</div>
        </div>
      </div>

      {/* Chart */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Daily Calories</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
            <YAxis stroke="var(--text-muted)" fontSize={12} />
            <Tooltip contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }} />
            <Bar dataKey="calories" fill="var(--accent)" radius={[4, 4, 0, 0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Weekend vs weekday */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Weekday vs Weekend</h3>
          <div className="stat-row"><span className="stat-label">Weekday avg</span><span className="stat-value">{data?.weekdayAvgCalories} kcal</span></div>
          <div className="stat-row"><span className="stat-label">Weekend avg</span>
            <span className="stat-value" style={{ color: data?.weekendAvgCalories > data?.weekdayAvgCalories + 300 ? 'var(--warning)' : 'var(--text)' }}>
              {data?.weekendAvgCalories} kcal
            </span>
          </div>
          <div className="stat-row"><span className="stat-label">Avg protein</span><span className="stat-value">{data?.avgDailyProteinG}g</span></div>
          {data?.weightTrend != null && (
            <div className="stat-row">
              <span className="stat-label">Weight trend</span>
              <span className="stat-value" style={{ color: data.weightTrend < 0 ? 'var(--accent)' : 'var(--text)' }}>
                {data.weightTrend > 0 ? '+' : ''}{data.weightTrend} kg
              </span>
            </div>
          )}
          {data?.sevenDayAvgWeight && (
            <div className="stat-row"><span className="stat-label">7-day avg weight</span><span className="stat-value">{data.sevenDayAvgWeight} kg</span></div>
          )}
        </div>
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>💡 Insights</h3>
          {data?.insights?.map((ins, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 12, fontSize: 14, alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--accent)', marginTop: 2 }}>→</span>
              <span>{ins}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
