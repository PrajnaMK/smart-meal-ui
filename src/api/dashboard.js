import client from './client'

export const getDaily = (date) => client.get('/dashboard/daily', { params: date ? { date } : {} }).then(r => r.data)
export const getWeekly = () => client.get('/dashboard/weekly').then(r => r.data)
