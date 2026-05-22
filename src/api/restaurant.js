import client from './client'

export const getGuide = (cuisine) => client.get('/restaurant', { params: { cuisine } }).then(r => r.data)
export const getCuisines = () => client.get('/restaurant/cuisines').then(r => r.data)
