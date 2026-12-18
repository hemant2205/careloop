import api from './api'

export async function getCheckIns() {
  const { data } = await api.get('/checkins')
  return data
}

export async function createCheckIn(checkIn) {
  const { data } = await api.post('/checkins', checkIn)
  return data
}

export async function updateCheckIn(id, checkIn) {
  const { data } = await api.put(`/checkins/${encodeURIComponent(id)}`, checkIn)
  return data
}

export async function deleteCheckIn(id) {
  const { data } = await api.delete(`/checkins/${encodeURIComponent(id)}`)
  return data
}
