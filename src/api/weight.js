import client from './client'

export const logWeight = (data) => client.post('/weight', data).then(r => r.data)
export const getWeightHistory = (days = 30) => client.get('/weight', { params: { days } }).then(r => r.data)
