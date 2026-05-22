import client from './client'

export const logMeal = (data) => client.post('/meals', data).then(r => r.data)
export const logMealFromRecipe = (data) => client.post('/meals/from-recipe', data).then(r => r.data)
export const getMeals = (date) => client.get('/meals', { params: date ? { date } : {} }).then(r => r.data)
export const updateMeal = (id, data) => client.put(`/meals/${id}`, data).then(r => r.data)
export const deleteMeal = (id) => client.delete(`/meals/${id}`).then(r => r.data)
export const getRecentMeals = () => client.get('/meals/recent').then(r => r.data)
