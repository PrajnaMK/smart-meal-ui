import client from './client'

export const createRecipe = (data) => client.post('/recipes', data).then(r => r.data)
export const getRecipes = () => client.get('/recipes').then(r => r.data)
export const getRecipe = (id) => client.get(`/recipes/${id}`).then(r => r.data)
export const updateRecipe = (id, data) => client.put(`/recipes/${id}`, data).then(r => r.data)
export const deleteRecipe = (id) => client.delete(`/recipes/${id}`).then(r => r.data)
