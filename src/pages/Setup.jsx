import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setupProfile, updateProfile, getProfile } from '../api/user'
import { useAuth } from '../context/AuthContext'

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary (desk job, no exercise)' },
  { value: 'lightly_active', label: 'Lightly Active (1–3 days/week)' },
  { value: 'moderately_active', label: 'Moderately Active (3–5 days/week)' },
  { value: 'very_active', label: 'Very Active (6–7 days/week)' },
  { value: 'extremely_active', label: 'Extremely Active (athlete/physical job)' },
]

export default function Setup() {
  const { updateProfileStatus, user } = useAuth()
  const navigate = useNavigate()
  const [isEdit, setIsEdit] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [manualOverride, setManualOverride] = useState(false)
  const [weightUnit, setWeightUnit] = useState('kg')

  const [form, setForm] = useState({
    weightKg: '', heightCm: '', age: '', sex: 'female',
    goalWeightKg: '', activityLevel: 'moderately_active',
    goals: ['weight_loss'],
    calorieTarget: '', proteinTarget: '',
  })

  useEffect(() => {
    getProfile()
      .then(profile => {
        if (profile?.weightKg) {
          setIsEdit(true)
          setForm({
            weightKg: profile.weightKg ?? '',       // stored as kg, display converts on unit toggle
            heightCm: profile.heightCm ?? '',
            age: profile.age ?? '',
            sex: profile.sex ?? 'female',
            goalWeightKg: profile.goalWeightKg ?? '',
            activityLevel: profile.activityLevel ?? 'moderately_active',
            goals: profile.goals ?? ['weight_loss'],
            calorieTarget: '',
            proteinTarget: '',
          })
          // Do not auto-enable override — always recalculate unless user explicitly toggles it on
        }
      })
      .catch(() => {})
      .finally(() => setPageLoading(false))
  }, [])

  const toDisplay = (kg) => {
    if (!kg) return ''
    return weightUnit === 'lbs' ? +(kg * 2.20462).toFixed(1) : kg
  }
  const toKg = (val) => {
    if (!val) return ''
    return weightUnit === 'lbs' ? +(val / 2.20462).toFixed(2) : +val
  }

  const handleUnitToggle = (unit) => {
    if (unit === weightUnit) return
    setWeightUnit(unit)
    const convert = (val) => {
      if (!val) return ''
      return unit === 'lbs'
        ? +(+val * 2.20462).toFixed(1)   // kg → lbs
        : +(+val / 2.20462).toFixed(2)   // lbs → kg
    }
    setForm(f => ({ ...f, weightKg: convert(f.weightKg), goalWeightKg: convert(f.goalWeightKg) }))
  }

  const toggleGoal = (g) => {
    setForm(f => ({
      ...f,
      goals: f.goals.includes(g) ? f.goals.filter(x => x !== g) : [...f.goals, g]
    }))
  }

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    try {
      const payload = {
        ...form,
        weightKg: weightUnit === 'lbs' ? +(+form.weightKg / 2.20462).toFixed(2) : +form.weightKg,
        goalWeightKg: weightUnit === 'lbs' ? +(+form.goalWeightKg / 2.20462).toFixed(2) : +form.goalWeightKg,
        heightCm: +form.heightCm,
        age: +form.age,
        calorieTarget: manualOverride && form.calorieTarget ? +form.calorieTarget : undefined,
        proteinTarget: manualOverride && form.proteinTarget ? +form.proteinTarget : undefined,
      }
      if (isEdit) {
        await updateProfile(payload)
        setSuccess('Profile updated! Targets recalculated.')
        setTimeout(() => navigate('/'), 1200)
      } else {
        await setupProfile(payload)
        updateProfileStatus(true)
        navigate('/')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile')
    } finally { setLoading(false) }
  }

  if (pageLoading) return <div className="page"><div className="spinner" /></div>

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 540 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>{isEdit ? 'Edit Profile & Targets' : 'Set Up Your Profile'}</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 14 }}>
            {isEdit ? 'Update your details — targets will be recalculated' : 'We will calculate your personalized calorie and protein targets'}
          </p>
        </div>

        <div className="card">
          {error && <div className="error-msg">{error}</div>}
          {success && <div className="success-msg">{success}</div>}

          <form onSubmit={handle}>
            {/* Weight unit toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <label className="label" style={{ marginBottom: 0 }}>Weight Unit</label>
              <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: 6, padding: 3, gap: 2 }}>
                {['kg', 'lbs'].map(u => (
                  <button key={u} type="button" onClick={() => handleUnitToggle(u)}
                    style={{
                      padding: '4px 16px', borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                      background: weightUnit === u ? 'var(--accent)' : 'transparent',
                      color: weightUnit === u ? '#fff' : 'var(--text-muted)',
                      transition: 'all 0.15s',
                    }}>
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="label">Current Weight ({weightUnit})</label>
                <input className="input" type="number" step="0.1"
                  placeholder={weightUnit === 'lbs' ? 'e.g. 130' : 'e.g. 59'}
                  value={form.weightKg} onChange={e => setForm({ ...form, weightKg: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="label">Goal Weight ({weightUnit})</label>
                <input className="input" type="number" step="0.1"
                  placeholder={weightUnit === 'lbs' ? 'e.g. 117' : 'e.g. 53'}
                  value={form.goalWeightKg} onChange={e => setForm({ ...form, goalWeightKg: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="label">Height (cm)</label>
                <input className="input" type="number" placeholder="e.g. 165"
                  value={form.heightCm} onChange={e => setForm({ ...form, heightCm: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="label">Age</label>
                <input className="input" type="number" placeholder="e.g. 28"
                  value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} required />
              </div>
            </div>

            <div className="form-group">
              <label className="label">Sex</label>
              <select className="input" value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })}>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="label">Activity Level</label>
              <select className="input" value={form.activityLevel} onChange={e => setForm({ ...form, activityLevel: e.target.value })}>
                {ACTIVITY_LEVELS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="label">Goal</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { value: 'weight_loss', label: 'Fat Loss (Cutting)', desc: '500 kcal deficit · lose fat, preserve muscle' },
                  { value: 'muscle_gain', label: 'Muscle Gain (Bulking)', desc: '300 kcal surplus · build mass' },
                  { value: 'general_health', label: 'Maintenance', desc: 'eat at TDEE · no bulk or cut' },
                ].map(g => (
                  <button key={g.value} type="button" onClick={() => toggleGoal(g.value)}
                    style={{
                      padding: '10px 16px', borderRadius: 8, border: '1.5px solid', textAlign: 'left',
                      borderColor: form.goals.includes(g.value) ? 'var(--accent)' : 'var(--border)',
                      background: form.goals.includes(g.value) ? 'rgba(139,92,246,0.08)' : 'var(--surface)',
                      color: 'var(--text)',
                      fontSize: 13, fontWeight: 500, cursor: 'pointer',
                    }}>
                    <div style={{ color: form.goals.includes(g.value) ? 'var(--accent)' : 'var(--text)' }}>{g.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontWeight: 400 }}>{g.desc}</div>
                  </button>
                ))}
              </div>
              {form.goals.includes('weight_loss') && form.goals.includes('muscle_gain') && (
                <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 8, padding: '6px 10px', background: 'rgba(139,92,246,0.08)', borderRadius: 6 }}>
                  Both selected = Body Recomposition — 250 kcal deficit, high protein. Lose fat and build muscle simultaneously.
                </div>
              )}
            </div>

            {/* Manual target override */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Override Targets Manually</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Skip auto-calculation and set your own targets</div>
                </div>
                <button type="button" onClick={() => setManualOverride(v => !v)}
                  style={{
                    width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                    background: manualOverride ? 'var(--accent)' : 'var(--border)', transition: 'background 0.2s', position: 'relative',
                  }}>
                  <span style={{
                    position: 'absolute', top: 3, left: manualOverride ? 22 : 3,
                    width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s',
                  }} />
                </button>
              </div>

              {manualOverride && (
                <div className="grid-2">
                  <div className="form-group">
                    <label className="label">Daily Calorie Target (kcal)</label>
                    <input className="input" type="number" placeholder="e.g. 1500"
                      value={form.calorieTarget} onChange={e => setForm({ ...form, calorieTarget: e.target.value })} />
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>For fat loss: 1400–1600 kcal</div>
                  </div>
                  <div className="form-group">
                    <label className="label">Daily Protein Target (g)</label>
                    <input className="input" type="number" placeholder="e.g. 55"
                      value={form.proteinTarget} onChange={e => setForm({ ...form, proteinTarget: e.target.value })} />
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Recommended: 80–120g for fat loss</div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              {isEdit && (
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => navigate('/')}>
                  Cancel
                </button>
              )}
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ flex: 2 }}>
                {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Calculate & Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
