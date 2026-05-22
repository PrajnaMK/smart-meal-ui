import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { logMeal, getRecentMeals } from '../api/meals'
import { getRecipes } from '../api/recipes'
import { searchLocalFood, searchFoodUSDA } from '../api/nutrition'
import FeedbackBadge from '../components/FeedbackBadge'

const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']
const emptyIngredient = () => ({ name: '', quantityG: '', per100g: null })

function computeMacros(ing) {
  if (!ing.per100g || !+ing.quantityG) return null
  const r = +ing.quantityG / 100
  return {
    calories: Math.round(ing.per100g.calories * r),
    proteinG: +(ing.per100g.proteinG * r).toFixed(1),
    carbsG: +(ing.per100g.carbsG * r).toFixed(1),
    fatG: +(ing.per100g.fatG * r).toFixed(1),
  }
}

function RecentMealsList({ meals, loggingId, onLog }) {
  const [selected, setSelected] = useState(null)
  const [mealType, setMealType] = useState('LUNCH')
  const [date, setDate] = useState('')

  const handleSelect = (meal) => {
    if (selected?.id === meal.id) { setSelected(null); return }
    setSelected(meal)
    setMealType(meal.mealType || 'LUNCH')
    setDate('')
  }

  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
        Your last 20 meals — tap one to log it again.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {meals.map(meal => (
          <div key={meal.id}>
            <div onClick={() => handleSelect(meal)}
              style={{
                padding: '12px 16px', borderRadius: selected?.id === meal.id ? '8px 8px 0 0' : 8,
                cursor: 'pointer',
                border: `1.5px solid ${selected?.id === meal.id ? 'var(--accent)' : 'var(--border)'}`,
                background: selected?.id === meal.id ? 'rgba(139,92,246,0.08)' : 'var(--surface)',
                transition: 'all 0.15s',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{meal.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>{meal.mealType}</span>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{meal.caloriesAvg} kcal</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                P {meal.proteinG?.toFixed(1)}g · C {meal.carbsG?.toFixed(1)}g · F {meal.fatG?.toFixed(1)}g
              </div>
            </div>

            {selected?.id === meal.id && (
              <div style={{
                padding: '12px 16px', background: 'rgba(139,92,246,0.05)',
                border: '1.5px solid var(--accent)', borderTop: 'none', borderRadius: '0 0 8px 8px',
              }}>
                <div className="grid-2" style={{ marginBottom: 10 }}>
                  <div className="form-group">
                    <label className="label" style={{ fontSize: 11 }}>Meal Type</label>
                    <select className="input" value={mealType} onChange={e => setMealType(e.target.value)}>
                      {MEAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label" style={{ fontSize: 11 }}>Date (optional)</label>
                    <input className="input" type="date" value={date}
                      onChange={e => setDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]} />
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }}
                  disabled={loggingId === meal.id}
                  onClick={() => onLog(meal, mealType, date)}>
                  {loggingId === meal.id ? 'Logging...' : `Log "${meal.name}" Again`}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LogMeal() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('describe')
  const [result, setResult] = useState(null)

  // ── Describe tab ──
  const [mealName, setMealName] = useState('')
  const [ingredients, setIngredients] = useState([emptyIngredient()])
  const [searches, setSearches] = useState([{ loading: false, suggestions: [], open: false, rateLimit: false }])
  const [descMealType, setDescMealType] = useState('LUNCH')
  const [descDate, setDescDate] = useState('')
  const [descLoading, setDescLoading] = useState(false)
  const [descError, setDescError] = useState('')
  const timers = useRef([])

  // ── Recent tab ──
  const [recentMeals, setRecentMeals] = useState([])
  const [recentLoading, setRecentLoading] = useState(false)
  const [recentLoggingId, setRecentLoggingId] = useState(null)

  // ── Recipe tab ──
  const [recipes, setRecipes] = useState([])
  const [recipesLoading, setRecipesLoading] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [servings, setServings] = useState(1)
  const [recMealType, setRecMealType] = useState('LUNCH')
  const [recDate, setRecDate] = useState('')
  const [recLoading, setRecLoading] = useState(false)
  const [recError, setRecError] = useState('')

  useEffect(() => {
    if (tab === 'recipe' && !recipes.length) {
      setRecipesLoading(true)
      getRecipes().then(setRecipes).catch(console.error).finally(() => setRecipesLoading(false))
    }
    if (tab === 'recent' && !recentMeals.length) {
      setRecentLoading(true)
      getRecentMeals().then(setRecentMeals).catch(console.error).finally(() => setRecentLoading(false))
    }
  }, [tab])

  // ingredient search handlers
  const addIngredient = () => {
    setIngredients(p => [...p, emptyIngredient()])
    setSearches(p => [...p, { loading: false, suggestions: [], open: false, rateLimit: false }])
  }
  const removeIngredient = (i) => {
    clearTimeout(timers.current[i])
    setIngredients(p => p.filter((_, idx) => idx !== i))
    setSearches(p => p.filter((_, idx) => idx !== i))
  }
  const updateName = (i, val) => {
    setIngredients(p => { const a = [...p]; a[i] = { ...a[i], name: val, per100g: null }; return a })
    clearTimeout(timers.current[i])
    if (val.length < 2) {
      setSearches(p => { const a = [...p]; a[i] = { loading: false, suggestions: [], open: false }; return a })
      return
    }
    const local = searchLocalFood(val)
    const needsUSDA = local.length < 3
    setSearches(p => { const a = [...p]; a[i] = { loading: needsUSDA, suggestions: local, open: true }; return a })
    if (needsUSDA) {
      timers.current[i] = setTimeout(async () => {
        try {
          const usda = await searchFoodUSDA(val)
          const names = new Set(local.map(r => r.name.toLowerCase()))
          const extra = usda.filter(r => !names.has(r.name.toLowerCase()))
          setSearches(p => { const a = [...p]; a[i] = { loading: false, suggestions: [...local, ...extra].slice(0, 8), open: true }; return a })
        } catch (e) {
          const rateLimit = e.message === 'rate_limit'
          setSearches(p => { const a = [...p]; a[i] = { ...a[i], loading: false, rateLimit }; return a })
        }
      }, 600)
    }
  }
  const selectFood = (i, food) => {
    setIngredients(p => { const a = [...p]; a[i] = { ...a[i], name: food.name, per100g: food.per100g }; return a })
    setSearches(p => { const a = [...p]; a[i] = { loading: false, suggestions: [], open: false }; return a })
  }
  const closeDropdown = (i) => setTimeout(() => {
    setSearches(p => { const a = [...p]; if (a[i]) a[i] = { ...a[i], open: false }; return a })
  }, 150)
  const updateQuantity = (i, val) => {
    setIngredients(p => { const a = [...p]; a[i] = { ...a[i], quantityG: val }; return a })
  }

  const descTotals = ingredients.reduce((acc, ing) => {
    const m = computeMacros(ing)
    if (!m) return acc
    return { calories: acc.calories + m.calories, proteinG: +(acc.proteinG + m.proteinG).toFixed(1), carbsG: +(acc.carbsG + m.carbsG).toFixed(1), fatG: +(acc.fatG + m.fatG).toFixed(1) }
  }, { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 })

  const handleDescSubmit = async (e) => {
    e.preventDefault()
    if (!mealName.trim()) return
    setDescLoading(true); setDescError('')
    try {
      const payload = {
        name: mealName,
        mealType: descMealType,
        date: descDate || undefined,
        calories: descTotals.calories || undefined,
        proteinG: descTotals.proteinG || undefined,
        carbsG: descTotals.carbsG || undefined,
        fatG: descTotals.fatG || undefined,
      }
      const data = await logMeal(payload)
      setResult({ ...data, _preview: descTotals.calories ? descTotals : null })
    } catch (err) {
      setDescError(err.response?.data?.message || 'Failed to log meal')
    } finally { setDescLoading(false) }
  }

  // recipe tab
  const recipePreview = selectedRecipe ? {
    calories: Math.round((selectedRecipe.perServingCalories || 0) * servings),
    proteinG: +((selectedRecipe.perServingProteinG || 0) * servings).toFixed(1),
    carbsG: +((selectedRecipe.perServingCarbsG || 0) * servings).toFixed(1),
    fatG: +((selectedRecipe.perServingFatG || 0) * servings).toFixed(1),
  } : null

  const handleRecipeSubmit = async (e) => {
    e.preventDefault()
    if (!selectedRecipe) return
    setRecLoading(true); setRecError('')
    try {
      const payload = {
        recipeId: selectedRecipe.id,
        name: servings === 1 ? selectedRecipe.name : `${selectedRecipe.name} (×${servings})`,
        mealType: recMealType,
        date: recDate || undefined,
        servings,
        calories: recipePreview.calories,
        proteinG: recipePreview.proteinG,
        carbsG: recipePreview.carbsG,
        fatG: recipePreview.fatG,
      }
      const data = await logMeal(payload)
      setResult({ ...data, _preview: recipePreview })
    } catch (err) {
      setRecError(err.response?.data?.message || 'Failed to log meal')
    } finally { setRecLoading(false) }
  }

  const reset = () => {
    setResult(null); setMealName(''); setIngredients([emptyIngredient()]); setSearches([{ loading: false, suggestions: [], open: false }])
    setDescMealType('LUNCH'); setDescDate(''); setSelectedRecipe(null); setServings(1); setRecMealType('LUNCH'); setRecDate('')
  }

  const tabStyle = (t) => ({
    flex: 1, padding: '10px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    background: tab === t ? 'var(--accent)' : 'transparent',
    color: tab === t ? '#fff' : 'var(--text-muted)',
    border: 'none', borderRadius: 6, transition: 'all 0.15s',
  })

  // ── Result screen ──
  if (result) {
    const p = result._preview
    const cal = result.caloriesAvg ?? p?.calories
    const pro = result.proteinG ?? p?.proteinG
    const carb = result.carbsG ?? p?.carbsG
    const fat = result.fatG ?? p?.fatG
    return (
      <div className="page" style={{ maxWidth: 620 }}>
        <h1 className="page-title">Meal Logged</h1>
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 600 }}>{result.name}</h3>
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>{cal} kcal</span>
          </div>
          <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
            {[['Protein', pro + 'g', 'var(--accent)'], ['Carbs', carb + 'g', 'var(--accent2)'], ['Fat', fat + 'g', 'var(--warning)']].map(([k, v, c]) => (
              <div key={k} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: c }}>{v}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{k}</div>
              </div>
            ))}
            {result.caloriesMin && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{result.caloriesMin}–{result.caloriesMax}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>kcal range</div>
              </div>
            )}
          </div>
          {result.feedback && <FeedbackBadge feedback={result.feedback} />}
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button className="btn btn-secondary" onClick={reset}>Log Another</button>
            <button className="btn btn-primary" onClick={() => navigate('/')}>View Dashboard</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page" style={{ maxWidth: 620 }}>
      <h1 className="page-title">Log a Meal</h1>
      <p className="page-subtitle">Build from ingredients or pick a saved recipe</p>

      {/* Tabs */}
      <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: 8, padding: 4, marginBottom: 20, gap: 4 }}>
        <button style={tabStyle('describe')} onClick={() => setTab('describe')}>Describe Meal</button>
        <button style={tabStyle('recipe')} onClick={() => setTab('recipe')}>From Recipe</button>
        <button style={tabStyle('recent')} onClick={() => setTab('recent')}>Log Again</button>
      </div>

      {/* ── Describe tab ── */}
      {tab === 'describe' && (
        <div className="card">
          {descError && <div className="error-msg">{descError}</div>}
          <form onSubmit={handleDescSubmit}>

            <div className="form-group">
              <label className="label">Meal Name</label>
              <input className="input" placeholder='e.g. "Post-workout bowl"'
                value={mealName} onChange={e => setMealName(e.target.value)} required />
            </div>

            {/* Ingredients */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <label className="label" style={{ marginBottom: 0 }}>Ingredients</label>
                <button type="button" className="btn btn-secondary"
                  style={{ padding: '4px 12px', fontSize: 12 }} onClick={addIngredient}>+ Add</button>
              </div>

              {ingredients.map((ing, i) => {
                const s = searches[i] || { loading: false, suggestions: [], open: false }
                const macros = computeMacros(ing)
                return (
                  <div key={i} style={{ background: 'var(--surface)', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'center' }}>
                      <div style={{ flex: 2, position: 'relative' }}>
                        <input className="input" placeholder="Ingredient name" style={{ width: '100%' }}
                          value={ing.name}
                          onChange={e => updateName(i, e.target.value)}
                          onBlur={() => closeDropdown(i)}
                          required />
                        {s.open && (s.loading || s.suggestions.length > 0 || s.rateLimit) && (
                          <div style={{
                            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 200,
                            background: '#1a1a2e', border: '1px solid var(--border)',
                            borderRadius: 6, boxShadow: '0 6px 24px rgba(0,0,0,0.5)', marginTop: 2,
                          }}>
                            {s.loading && <div style={{ padding: '10px 12px', fontSize: 12, color: 'var(--text-muted)' }}>Searching USDA...</div>}
                            {s.rateLimit && <div style={{ padding: '8px 12px', fontSize: 11, color: 'var(--warning)', borderBottom: '1px solid var(--border)' }}>⚠ USDA rate limit reached — showing local results only</div>}
                            {s.suggestions.map(food => (
                              <div key={food.fdcId} onMouseDown={() => selectFood(i, food)}
                                style={{ padding: '9px 12px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span style={{ fontWeight: 500, fontSize: 13 }}>{food.name}</span>
                                  {food.source === 'usda' && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>USDA</span>}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                                  {food.per100g.calories} kcal · P {food.per100g.proteinG}g · C {food.per100g.carbsG}g · F {food.per100g.fatG}g per 100g
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <input className="input" placeholder="grams" type="number" style={{ flex: 1 }}
                        value={ing.quantityG} onChange={e => updateQuantity(i, e.target.value)} />
                      {ingredients.length > 1 && (
                        <button type="button" onClick={() => removeIngredient(i)}
                          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 18 }}>✕</button>
                      )}
                    </div>
                    {macros ? (
                      <div style={{ fontSize: 11, color: 'var(--accent)', paddingLeft: 2 }}>
                        {macros.calories} kcal · P {macros.proteinG}g · C {macros.carbsG}g · F {macros.fatG}g
                      </div>
                    ) : ing.per100g ? (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', paddingLeft: 2 }}>Enter grams to calculate</div>
                    ) : ing.name.length > 1 ? (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', paddingLeft: 2 }}>Select from suggestions above</div>
                    ) : null}
                  </div>
                )
              })}
            </div>

            {/* Totals preview */}
            {descTotals.calories > 0 && (
              <div style={{
                background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)',
                borderRadius: 8, padding: '12px 16px', marginBottom: 16,
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total</div>
                <div style={{ display: 'flex', gap: 20, fontSize: 14 }}>
                  <span><strong style={{ color: 'var(--accent)', fontSize: 22 }}>{descTotals.calories}</strong> kcal</span>
                  <span>P <strong>{descTotals.proteinG}g</strong></span>
                  <span>C <strong>{descTotals.carbsG}g</strong></span>
                  <span>F <strong>{descTotals.fatG}g</strong></span>
                </div>
              </div>
            )}

            <div className="grid-2">
              <div className="form-group">
                <label className="label">Meal Type</label>
                <select className="input" value={descMealType} onChange={e => setDescMealType(e.target.value)}>
                  {MEAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Date (optional)</label>
                <input className="input" type="date" value={descDate}
                  onChange={e => setDescDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]} />
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={descLoading} style={{ width: '100%' }}>
              {descLoading ? 'Logging...' : 'Log Meal'}
            </button>
          </form>
        </div>
      )}

      {/* ── Recent tab ── */}
      {tab === 'recent' && (
        <div className="card">
          {recentLoading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : !recentMeals.length ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🍽️</div>
              <p>No recent meals yet. Log your first meal!</p>
            </div>
          ) : (
            <RecentMealsList
              meals={recentMeals}
              loggingId={recentLoggingId}
              onLog={async (meal, mealType, date) => {
                setRecentLoggingId(meal.id)
                try {
                  const data = await logMeal({
                    name: meal.name,
                    mealType,
                    date: date || undefined,
                    calories: meal.caloriesAvg,
                    proteinG: meal.proteinG,
                    carbsG: meal.carbsG,
                    fatG: meal.fatG,
                  })
                  setResult({ ...data, _preview: { calories: meal.caloriesAvg, proteinG: meal.proteinG, carbsG: meal.carbsG, fatG: meal.fatG } })
                } catch (err) {
                  alert(err.response?.data?.message || 'Failed to log meal')
                } finally {
                  setRecentLoggingId(null)
                }
              }}
            />
          )}
        </div>
      )}

      {/* ── From Recipe tab ── */}
      {tab === 'recipe' && (
        <div className="card">
          {recError && <div className="error-msg">{recError}</div>}
          {recipesLoading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          ) : !recipes.length ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
              <p>No saved recipes yet.</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/recipes')}>
                Build a Recipe
              </button>
            </div>
          ) : (
            <form onSubmit={handleRecipeSubmit}>
              <label className="label">Pick a Recipe</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {recipes.map(r => (
                  <div key={r.id} onClick={() => { setSelectedRecipe(r); setServings(1) }}
                    style={{
                      padding: '12px 16px', borderRadius: 8, cursor: 'pointer',
                      border: `1.5px solid ${selectedRecipe?.id === r.id ? 'var(--accent)' : 'var(--border)'}`,
                      background: selectedRecipe?.id === r.id ? 'rgba(139,92,246,0.08)' : 'var(--surface)',
                      transition: 'all 0.15s',
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{r.name}</span>
                      <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{r.perServingCalories} kcal/srv</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                      P {r.perServingProteinG?.toFixed(1)}g · C {r.perServingCarbsG?.toFixed(1)}g · F {r.perServingFatG?.toFixed(1)}g
                      &nbsp;·&nbsp; {r.ingredients?.length || 0} ingredients
                    </div>
                  </div>
                ))}
              </div>

              {selectedRecipe && (
                <>
                  <div className="grid-2" style={{ marginBottom: 12 }}>
                    <div className="form-group">
                      <label className="label">Servings</label>
                      <input className="input" type="number" min="0.5" max="10" step="0.5"
                        value={servings} onChange={e => setServings(+e.target.value || 1)} />
                    </div>
                    <div className="form-group">
                      <label className="label">Meal Type</label>
                      <select className="input" value={recMealType} onChange={e => setRecMealType(e.target.value)}>
                        {MEAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="label">Date (optional)</label>
                    <input className="input" type="date" value={recDate}
                      onChange={e => setRecDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]} />
                  </div>

                  {recipePreview && (
                    <div style={{
                      background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)',
                      borderRadius: 8, padding: '12px 16px', marginBottom: 16,
                    }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {servings === 1 ? '1 serving' : `${servings} servings`} · exact macros
                      </div>
                      <div style={{ display: 'flex', gap: 20, fontSize: 14 }}>
                        <span><strong style={{ color: 'var(--accent)', fontSize: 22 }}>{recipePreview.calories}</strong> kcal</span>
                        <span>P <strong>{recipePreview.proteinG}g</strong></span>
                        <span>C <strong>{recipePreview.carbsG}g</strong></span>
                        <span>F <strong>{recipePreview.fatG}g</strong></span>
                      </div>
                    </div>
                  )}
                </>
              )}

              <button className="btn btn-primary" type="submit"
                disabled={recLoading || !selectedRecipe} style={{ width: '100%' }}>
                {recLoading ? 'Logging...' : selectedRecipe ? `Log ${selectedRecipe.name}` : 'Select a recipe above'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
