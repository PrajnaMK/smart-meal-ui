import client from './client'

export const getProfile = () => client.get('/user/profile').then(r => r.data)
export const setupProfile = (data) => client.post('/user/setup', data).then(r => r.data)
export const updateProfile = (data) => client.put('/user/profile', data).then(r => r.data)
