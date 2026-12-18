import api from './api'

export async function getPatients(search = '') {
  const { data } = await api.get('/doctor/patients', {
    params: search ? { search } : undefined,
  })
  return data
}

export async function getPatientCheckIns(patientId) {
  const { data } = await api.get(`/doctor/patients/${encodeURIComponent(patientId)}/checkins`)
  return data
}

export async function getFlaggedCheckIns() {
  const { data } = await api.get('/doctor/flagged')
  return data
}
