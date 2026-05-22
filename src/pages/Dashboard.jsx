import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PieChart, Pie, Cell } from 'recharts'
import { getDaily } from '../api/dashboard'
import { deleteMeal, updateMeal } from '../api/meals'
import FeedbackBadge from '../components/FeedbackBadge'

const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']

const PRE_WORKOUT_TIPS = {
  morning: ['Banana (100g) + black coffee', '4 plums + 5 almonds', '½ cup oats + 1 egg white'],
  evening: ['¼ mango + small protein shake', 'Rice cake + peanut butter (1 tsp)', '100g sweet potato + boiled egg'],
}

function CalorieRing({ consumed, target, over }) {
  const pct = Math.min(consumed / Math.max(target, 1), 1)
  const remaining = Math.max(0, target - consumed)
  const ringData = [
    { value: consumed },
    { value: Math.max(0, remaining) },
  ]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ position: 'relative', width: 90, height: 90, flexShrink: 0 }}>
        <PieChart width={90} height={90}>
          <Pie data={ringData} cx={40} cy={40} innerRadius={28} outerRadius={42}
            startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0}>
            <Cell fill={over ? 'var(--danger)' : 'var(--accent)'} />
            <Cell fill="rgba(255,255,255,0.06)" />
          </Pie>
        </PieChart>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 13, fontWeight: 700,
          color: over ? 'var(--danger)' : 'var(--accent)',
        }}>
          {Math.round(pct * 100)}%
        </div>
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>
          {consumed}
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}> / {target}</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
          {over ? <span style={{ color: 'var(--danger)' }}>{consumed - target} over target</span>
                : <span>{remaining} kcal remaining</span>}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [editSaving, setEditSaving] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  const load = async () => {
    setLoading(true)
    try { setData(await getDaily(date)) }
    catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [date])

  const prevDay = () => {
    const d = new Date(date + 'T12:00:00')
    d.setDate(d.getDate() - 1)
    setDate(d.toISOString().split('T')[0])
  }
  const nextDay = () => {
    const d = new Date(date + 'T12:00:00')
    d.setDate(d.getDate() + 1)
    const next = d.toISOString().split('T')[0]
    if (next <= today) setDate(next)
  }
  const formatDate = (d) => {
    if (d === today) return 'Today'
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
    if (d === yesterday.toISOString().split('T')[0]) return 'Yesterday'
    return new Date(d + 'T12:00:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  const handleDelete = async (id) => {
    await deleteMeal(id)
    load()
  }

  const startEdit = (meal) => {
    setEditingId(meal.id)
    setEditForm({
      name: meal.name,
      mealType: meal.mealType,
      calories: meal.caloriesAvg,
      proteinG: meal.proteinG,
      carbsG: meal.carbsG,
      fatG: meal.fatG,
    })
  }
  const cancelEdit = () => { setEditingId(null); setEditForm({}) }
  const saveEdit = async (id) => {
    setEditSaving(true)
    try {
      await updateMeal(id, editForm)
      setEditingId(null)
      load()
    } catch (e) { console.error(e) }
    finally { setEditSaving(false) }
  }

  // Pre-workout suggestion logic
  const hour = new Date().getHours()
  const isMorningWorkout = hour >= 6 && hour <= 9
  const isEveningWorkout = hour >= 16 && hour <= 19
  const showPreWorkout = (isMorningWorkout || isEveningWorkout) && date === today
  const workoutTips = isMorningWorkout ? PRE_WORKOUT_TIPS.morning : PRE_WORKOUT_TIPS.evening
  const workoutLabel = isMorningWorkout ? 'Morning workout coming up?' : 'Evening workout soon?'

  if (loading) return <div className="page"><div className="spinner" /></div>

  const calPct = data ? Math.min(data.totalCalories / data.calorieTarget * 100, 100) : 0
  const proteinPct = data ? Math.min(data.totalProteinG / data.proteinTarget * 100, 100) : 0
  const isOver = data?.totalCalories > data?.calorieTarget

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 className="page-title">Daily Dashboard</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            {data?.status === 'DEFICIT' ? '✅ In deficit — on track' :
             data?.status === 'SURPLUS' ? '⚠️ Surplus day' : '〰️ At maintenance'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Date navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface)', borderRadius: 8, padding: '6px 12px', border: '1px solid var(--border)' }}>
            <button onClick={prevDay} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16, padding: '0 4px', lineHeight: 1 }}>‹</button>
            <span style={{ fontSize: 13, fontWeight: 600, minWidth: 90, textAlign: 'center' }}>{formatDate(date)}</span>
            <button onClick={nextDay} disabled={date === today}
              style={{ background: 'none', border: 'none', color: date === today ? 'var(--border)' : 'var(--text-muted)', cursor: date === today ? 'default' : 'pointer', fontSize: 16, padding: '0 4px', lineHeight: 1 }}>›</button>
          </div>
          <Link to="/log"><button className="btn btn-primary">+ Log Meal</button></Link>
        </div>
      </div>

      {/* Alerts */}
      {data?.carbStackingAlert && <div className="error-msg" style={{ background: '#451a03', borderColor: 'var(--warning)', color: 'var(--warning)', marginBottom: 12 }}>⚠️ {data.carbStackingAlert}</div>}
      {data?.proteinAlert && <div className="error-msg" style={{ background: '#1e1b4b', borderColor: 'var(--accent2)', color: 'var(--accent2)', marginBottom: 12 }}>💡 {data.proteinAlert}</div>}

      {/* Pre-workout card */}
      {showPreWorkout && (
        <div style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 10, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <span style={{ fontSize: 24 }}>⚡</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{workoutLabel} Light snack suggestions:</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {workoutTips.map((tip, i) => (
                <span key={i} style={{ background: 'rgba(139,92,246,0.15)', borderRadius: 20, padding: '3px 12px', fontSize: 12, color: 'var(--accent)' }}>{tip}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {/* Calories with ring */}
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Calories</div>
          <CalorieRing consumed={data?.totalCalories || 0} target={data?.calorieTarget || 0} over={isOver} />
        </div>

        {/* Protein */}
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Protein</div>
          <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
            {data?.totalProteinG}g
            <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}> / {data?.proteinTarget}g</span>
          </div>
          <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)', marginBottom: 6 }}>
            <div style={{ height: '100%', borderRadius: 3, background: 'var(--accent)', width: `${proteinPct}%`, transition: 'width 0.4s' }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{data?.proteinRemaining}g remaining</div>
        </div>

        {/* Macros */}
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Macros</div>
          <div style={{ fontSize: 13 }}>
            <div className="stat-row"><span className="stat-label">Carbs</span><span className="stat-value">{data?.totalCarbsG}g</span></div>
            <div className="stat-row"><span className="stat-label">Fat</span><span className="stat-value">{data?.totalFatG}g</span></div>
            <div className="stat-row" style={{ borderBottom: 'none' }}>
              <span className="stat-label">Status</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{data?.dailySummary?.split('|')[0]}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Meals list */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>{formatDate(date)}'s Meals</h2>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{data?.meals?.length || 0} logged</span>
        </div>

        {!data?.meals?.length ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🍽️</div>
            <p>No meals logged{date === today ? ' yet today' : ' on this day'}</p>
            {date === today && <Link to="/log"><button className="btn btn-primary" style={{ marginTop: 16 }}>Log your first meal</button></Link>}
          </div>
        ) : data.meals.map(meal => (
          <div key={meal.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
            {editingId === meal.id ? (
              /* Edit form */
              <div style={{ background: 'var(--surface)', borderRadius: 8, padding: 12 }}>
                <div className="grid-2" style={{ marginBottom: 8 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="label">Name</label>
                    <input className="input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="label">Meal Type</label>
                    <select className="input" value={editForm.mealType} onChange={e => setEditForm({ ...editForm, mealType: e.target.value })}>
                      {MEAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 10 }}>
                  {[['Calories', 'calories'], ['Protein (g)', 'proteinG'], ['Carbs (g)', 'carbsG'], ['Fat (g)', 'fatG']].map(([label, key]) => (
                    <div key={key}>
                      <label className="label">{label}</label>
                      <input className="input" type="number" step="0.1" value={editForm[key]}
                        onChange={e => setEditForm({ ...editForm, [key]: e.target.value })} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" style={{ padding: '6px 16px', fontSize: 13 }}
                    disabled={editSaving} onClick={() => saveEdit(meal.id)}>
                    {editSaving ? 'Saving…' : 'Save'}
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '6px 16px', fontSize: 13 }} onClick={cancelEdit}>Cancel</button>
                </div>
              </div>
            ) : (
              /* Normal view */
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <span style={{ fontWeight: 600, marginRight: 10 }}>{meal.name}</span>
                    <span className="badge badge-blue" style={{ fontSize: 10 }}>{meal.mealType}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{meal.caloriesAvg} kcal</span>
                    <button onClick={() => startEdit(meal)}
                      style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-muted)', cursor: 'pointer', padding: '3px 8px', fontSize: 12 }}>
                      Edit
                    </button>
                    <button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => handleDelete(meal.id)}>✕</button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                  <span>P: {meal.proteinG}g</span>
                  <span>C: {meal.carbsG}g</span>
                  <span>F: {meal.fatG}g</span>
                  {meal.caloriesMin !== meal.caloriesMax && <span>{meal.caloriesMin}–{meal.caloriesMax} kcal range</span>}
                </div>
                {meal.feedback && <FeedbackBadge feedback={meal.feedback} />}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
