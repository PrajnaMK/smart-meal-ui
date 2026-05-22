import { useState, useEffect, useRef } from 'react'
import { createRecipe, getRecipes, updateRecipe, deleteRecipe } from '../api/recipes'
import { searchLocalFood, searchFoodUSDA } from '../api/nutrition'

const emptyIngredient = () => ({ name: '', quantityG: '', per100g: null })
const emptyForm = () => ({ name: '', servings: 1, ingredients: [emptyIngredient()] })
const emptySearches = () => [{ loading: false, suggestions: [], open: false, rateLimit: false }]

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

function per100gFromStored(ing) {
  if (!ing.quantityG || ing.quantityG <= 0) return null
  const r = 100 / ing.quantityG
  return {
    calories: Math.round((ing.calories || 0) * r),
    proteinG: +((ing.proteinG || 0) * r).toFixed(1),
    carbsG: +((ing.carbsG || 0) * r).toFixed(1),
    fatG: +((ing.fatG || 0) * r).toFixed(1),
  }
}

export default function RecipeBuilder() {
  const [recipes, setRecipes] = useState([])
  const [form, setForm] = useState(emptyForm())
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searches, setSearches] = useState(emptySearches())
  const timers = useRef([])

  const load = () => getRecipes().then(setRecipes).catch(console.error)
  useEffect(() => { load() }, [])

  const startEdit = (r) => {
    const ingredients = r.ingredients?.length
      ? r.ingredients.map(ing => ({
          name: ing.name,
          quantityG: String(ing.quantityG ?? ''),
          per100g: per100gFromStored(ing),
        }))
      : [emptyIngredient()]
    setForm({ name: r.name, servings: r.servings ?? 1, ingredients })
    setSearches(ingredients.map(() => ({ loading: false, suggestions: [], open: false, rateLimit: false })))
    setEditingId(r.id)
    setError(''); setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm())
    setSearches(emptySearches())
    setError(''); setSuccess('')
  }

  const addIngredient = () => {
    setForm(f => ({ ...f, ingredients: [...f.ingredients, emptyIngredient()] }))
    setSearches(s => [...s, { loading: false, suggestions: [], open: false, rateLimit: false }])
  }

  const removeIngredient = (i) => {
    clearTimeout(timers.current[i])
    setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }))
    setSearches(s => s.filter((_, idx) => idx !== i))
  }

  const updateName = (i, val) => {
    setForm(f => {
      const ing = [...f.ingredients]
      ing[i] = { ...ing[i], name: val, per100g: null }
      return { ...f, ingredients: ing }
    })
    clearTimeout(timers.current[i])
    if (val.length < 2) {
      setSearches(s => { const n = [...s]; n[i] = { loading: false, suggestions: [], open: false, rateLimit: false }; return n })
      return
    }
    const local = searchLocalFood(val)
    const needsUSDA = local.length < 3
    setSearches(s => { const n = [...s]; n[i] = { loading: needsUSDA, suggestions: local, open: true, rateLimit: false }; return n })
    if (needsUSDA) {
      timers.current[i] = setTimeout(async () => {
        try {
          const usda = await searchFoodUSDA(val)
          const localNames = new Set(local.map(r => r.name.toLowerCase()))
          const extra = usda.filter(r => !localNames.has(r.name.toLowerCase()))
          setSearches(s => { const n = [...s]; n[i] = { loading: false, suggestions: [...local, ...extra].slice(0, 8), open: true, rateLimit: false }; return n })
        } catch (e) {
          const rateLimit = e.message === 'rate_limit'
          setSearches(s => { const n = [...s]; n[i] = { ...n[i], loading: false, rateLimit }; return n })
        }
      }, 600)
    }
  }

  const selectFood = (i, food) => {
    setForm(f => {
      const ing = [...f.ingredients]
      ing[i] = { ...ing[i], name: food.name, per100g: food.per100g }
      return { ...f, ingredients: ing }
    })
    setSearches(s => { const n = [...s]; n[i] = { loading: false, suggestions: [], open: false, rateLimit: false }; return n })
  }

  const closeDropdown = (i) => {
    setTimeout(() => {
      setSearches(s => { const n = [...s]; if (n[i]) n[i] = { ...n[i], open: false }; return n })
    }, 150)
  }

  const updateQuantity = (i, val) => {
    setForm(f => {
      const ing = [...f.ingredients]; ing[i] = { ...ing[i], quantityG: val }; return { ...f, ingredients: ing }
    })
  }

  const totals = form.ingredients.reduce((acc, ing) => {
    const m = computeMacros(ing)
    if (!m) return acc
    return {
      calories: acc.calories + m.calories,
      proteinG: +(acc.proteinG + m.proteinG).toFixed(1),
      carbsG: +(acc.carbsG + m.carbsG).toFixed(1),
      fatG: +(acc.fatG + m.fatG).toFixed(1),
    }
  }, { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 })

  const servings = +form.servings || 1
  const perServing = {
    calories: Math.round(totals.calories / servings),
    proteinG: +(totals.proteinG / servings).toFixed(1),
    carbsG: +(totals.carbsG / servings).toFixed(1),
    fatG: +(totals.fatG / servings).toFixed(1),
  }

  const handle = async (e) => {
    e.preventDefault(); setSaving(true); setError(''); setSuccess('')
    try {
      const payload = {
        ...form,
        servings: +form.servings,
        ingredients: form.ingredients.map(i => {
          const m = computeMacros(i) || { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
          return { name: i.name, quantityG: +i.quantityG || null, ...m }
        })
      }
      if (editingId) {
        await updateRecipe(editingId, payload)
        setSuccess('Recipe updated!')
      } else {
        await createRecipe(payload)
        setSuccess('Recipe saved!')
      }
      cancelEdit()
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save recipe')
    } finally { setSaving(false) }
  }

  return (
    <div className="page">
      <h1 className="page-title">Recipe Builder</h1>
      <p className="page-subtitle">Type an ingredient, pick from suggestions, enter grams — macros calculated automatically</p>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* ── Form panel ── */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>{editingId ? 'Edit Recipe' : 'New Recipe'}</h2>
            {editingId && (
              <button type="button" className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: 12 }} onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
          {error && <div className="error-msg">{error}</div>}
          {success && <div className="success-msg">{success}</div>}

          <form onSubmit={handle}>
            <div className="grid-2">
              <div className="form-group">
                <label className="label">Recipe Name</label>
                <input className="input" placeholder='e.g. "Egg Fried Rice"'
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="label">Servings</label>
                <input className="input" type="number" min="1" value={form.servings}
                  onChange={e => setForm({ ...form, servings: e.target.value })} required />
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <label className="label" style={{ marginBottom: 0 }}>Ingredients</label>
                <button type="button" className="btn btn-secondary"
                  style={{ padding: '4px 12px', fontSize: 12 }} onClick={addIngredient}>+ Add</button>
              </div>

              {form.ingredients.map((ing, i) => {
                const s = searches[i] || { loading: false, suggestions: [], open: false, rateLimit: false }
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
                            {s.rateLimit && <div style={{ padding: '8px 12px', fontSize: 11, color: 'var(--warning)', borderBottom: '1px solid var(--border)' }}>⚠ USDA rate limit — showing local results only</div>}
                            {s.suggestions.map(food => (
                              <div key={food.fdcId} onMouseDown={() => selectFood(i, food)}
                                style={{ padding: '9px 12px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 500, fontSize: 13 }}>{food.name}</span>
                                  {food.source === 'usda' && <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 6 }}>USDA</span>}
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>
                                  {food.per100g.calories} kcal · P {food.per100g.proteinG}g · C {food.per100g.carbsG}g · F {food.per100g.fatG}g per 100g
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <input className="input" placeholder="grams" type="number" style={{ flex: 1 }}
                        value={ing.quantityG} onChange={e => updateQuantity(i, e.target.value)} />
                      {form.ingredients.length > 1 && (
                        <button type="button" onClick={() => removeIngredient(i)}
                          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 18 }}>✕</button>
                      )}
                    </div>
                    {macros ? (
                      <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--accent)', paddingLeft: 2 }}>
                        <span>{macros.calories} kcal</span>
                        <span>P {macros.proteinG}g</span>
                        <span>C {macros.carbsG}g</span>
                        <span>F {macros.fatG}g</span>
                      </div>
                    ) : ing.per100g ? (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', paddingLeft: 2 }}>Enter grams to calculate</div>
                    ) : ing.name.length > 1 ? (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', paddingLeft: 2 }}>Select an ingredient from the list above</div>
                    ) : null}
                  </div>
                )
              })}
            </div>

            {totals.calories > 0 && (
              <div style={{
                background: 'rgba(139,92,246,0.08)', borderRadius: 8, padding: 12, marginBottom: 16,
                border: '1px solid rgba(139,92,246,0.25)'
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {servings > 1 ? `Per Serving (÷${servings})` : 'Total'}
                </div>
                <div style={{ display: 'flex', gap: 20, fontSize: 14 }}>
                  <span><strong style={{ color: 'var(--accent)', fontSize: 22 }}>{perServing.calories}</strong> kcal</span>
                  <span>P <strong>{perServing.proteinG}g</strong></span>
                  <span>C <strong>{perServing.carbsG}g</strong></span>
                  <span>F <strong>{perServing.fatG}g</strong></span>
                </div>
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={saving} style={{ width: '100%' }}>
              {saving ? 'Saving...' : editingId ? 'Update Recipe' : 'Save Recipe'}
            </button>
          </form>
        </div>

        {/* ── Saved recipes panel ── */}
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Saved Recipes ({recipes.length})</h2>
          {!recipes.length ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>No recipes yet</div>
          ) : recipes.map(r => (
            <div key={r.id} className="card" style={{
              marginBottom: 12,
              border: editingId === r.id ? '1.5px solid var(--accent)' : undefined,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <span style={{ fontWeight: 600 }}>{r.name}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-secondary" style={{ padding: '3px 10px', fontSize: 12 }}
                    onClick={() => editingId === r.id ? cancelEdit() : startEdit(r)}>
                    {editingId === r.id ? 'Cancel' : 'Edit'}
                  </button>
                  <button className="btn btn-danger" style={{ padding: '3px 10px', fontSize: 12 }}
                    onClick={() => deleteRecipe(r.id).then(() => { if (editingId === r.id) cancelEdit(); load() })}>
                    Delete
                  </button>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                {r.servings} serving{r.servings > 1 ? 's' : ''} · {r.ingredients?.length || 0} ingredients
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
                <span><strong style={{ color: 'var(--accent)' }}>{r.perServingCalories}</strong> kcal/serving</span>
                <span>P: <strong>{r.perServingProteinG?.toFixed(1)}g</strong></span>
                <span>C: <strong>{r.perServingCarbsG?.toFixed(1)}g</strong></span>
                <span>F: <strong>{r.perServingFatG?.toFixed(1)}g</strong></span>
              </div>
              {r.ingredients?.length > 0 && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  {r.ingredients.map((ing, idx) => (
                    <div key={idx} style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', paddingBottom: 3 }}>
                      <span>{ing.name}</span>
                      <span>{ing.quantityG}g · {ing.calories} kcal</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
