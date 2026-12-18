import { AlertTriangle, ClipboardList, RefreshCw, Search, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import DoctorPatientHistory from '../components/DoctorPatientHistory'
import DoctorPatientTrends from '../components/DoctorPatientTrends'
import { useAuth } from '../context/AuthContext'
import { getFlaggedCheckIns, getPatientCheckIns, getPatients } from '../services/doctorService'
import '../components/dashboard.css'

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Unable to load the doctor dashboard.'
}

function getFlagReason(checkIn) {
  const reasons = []
  if (Number(checkIn.painLevel) >= 7) reasons.push('Pain at or above 7/10')
  if (Number(checkIn.temperature) >= 38) reasons.push('Temperature at or above 38 °C')
  return reasons.length ? reasons.join(' · ') : 'Flagged by the API demo rule'
}

function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function DoctorDashboard() {
  const { user } = useAuth()
  const location = useLocation()
  const [patients, setPatients] = useState([])
  const [histories, setHistories] = useState({})
  const [flagged, setFlagged] = useState([])
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      const [patientResponse, flaggedResponse] = await Promise.all([
        getPatients(),
        getFlaggedCheckIns(),
      ])
      if (!Array.isArray(patientResponse) || !Array.isArray(flaggedResponse)) {
        throw new Error('The doctor API returned an unexpected response.')
      }

      const historyEntries = await Promise.all(patientResponse.map(async (patient) => {
        if (!patient?._id) throw new Error('A patient record was missing its ID.')
        const response = await getPatientCheckIns(patient._id)
        if (!response?.patient || !Array.isArray(response.checkIns)) {
          throw new Error('A patient check-in response was not in the expected format.')
        }
        return [patient._id, response.checkIns]
      }))
      const nextHistories = Object.fromEntries(historyEntries)
      setPatients(patientResponse)
      setHistories(nextHistories)
      setFlagged(flaggedResponse)
      setSelectedPatientId((current) => (
        patientResponse.some((patient) => patient._id === current)
          ? current
          : patientResponse[0]?._id || ''
      ))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  function retryDashboard() {
    setIsLoading(true)
    setError('')
    loadDashboard()
  }

  useEffect(() => {
    if (isLoading) return
    const targetId = location.pathname === '/doctor/flagged'
      ? 'doctor-flagged-section'
      : location.pathname === '/doctor/patients'
        ? 'doctor-directory'
        : ''
    if (targetId) {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [isLoading, location.pathname])

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return patients
    return patients.filter((patient) => (
      `${patient.name || ''} ${patient.email || ''}`.toLocaleLowerCase().includes(query)
    ))
  }, [patients, search])

  const selectedPatient = patients.find((patient) => patient._id === selectedPatientId)
  const selectedCheckIns = histories[selectedPatientId] || []
  const totalCheckIns = Object.values(histories).reduce((total, records) => total + records.length, 0)
  const totalFlagged = Object.values(histories)
    .reduce((records, patientRecords) => records.concat(patientRecords.filter((record) => record.flagged)), [])
    .length
  const greetingName = user?.name
    ?.trim()
    .replace(/^(?:(?:dr\.?|doctor)(?:\s+|$))+/i, '')
    .split(/\s+/)[0] || 'there'

  return (
    <DashboardLayout>
      <section className="dashboard-welcome">
        <span className="dashboard-kicker">CARE TEAM SPACE · DEMO</span>
        <h1>Welcome, Dr. {greetingName}.</h1>
        <p>Review patient check-ins and follow-up trends using the demo records.</p>
      </section>
      <p className="attention-disclaimer" role="note">
        CareLoop is a demo, not a clinical diagnosis system. Attention flags follow a simple demo rule only:
        pain ≥ 7/10 or temperature ≥ 38 °C.
      </p>

      {isLoading ? (
        <p className="dashboard-status" role="status">Loading patient and check-in data...</p>
      ) : error ? (
        <div className="dashboard-error" role="alert">
          <p>{error}</p>
          <button type="button" className="dashboard-retry" onClick={retryDashboard}>
            <RefreshCw size={15} /> Try again
          </button>
        </div>
      ) : (
        <>
          <section className="dashboard-cards" aria-label="Doctor summary">
            <article className="dashboard-card">
              <span className="dashboard-card-icon"><UsersRound size={21} /></span>
              <h2>{patients.length} patient{patients.length === 1 ? '' : 's'}</h2>
              <p>Patients in the available directory.</p>
            </article>
            <article className="dashboard-card">
              <span className="dashboard-card-icon"><ClipboardList size={21} /></span>
              <h2>{totalCheckIns} check-in{totalCheckIns === 1 ? '' : 's'}</h2>
              <p>Available records across the patient directory.</p>
            </article>
            <article className="dashboard-card dashboard-card-accent">
              <span className="dashboard-card-icon"><AlertTriangle size={21} /></span>
              <h2>{totalFlagged} flagged record{totalFlagged === 1 ? '' : 's'}</h2>
              <p>Stored attention flags from available patient histories.</p>
            </article>
          </section>

          <section className="doctor-directory" id="doctor-directory" aria-labelledby="doctor-directory-title">
            <div className="history-heading">
              <div>
                <span className="dashboard-kicker">PATIENT DIRECTORY</span>
                <h2 id="doctor-directory-title">Patients</h2>
                <p>Search the available directory and select a patient to review their records.</p>
              </div>
              <label className="doctor-search">
                <Search size={17} aria-hidden="true" />
                <span className="sr-only">Search patients</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email"
                />
              </label>
            </div>
            {patients.length === 0 ? (
              <div className="history-empty">No patients are available in the directory.</div>
            ) : filteredPatients.length === 0 ? (
              <div className="history-empty">No patients match “{search}”.</div>
            ) : (
              <div className="doctor-patient-list">
                {filteredPatients.map((patient) => (
                  <button
                    className={`doctor-patient-option${selectedPatientId === patient._id ? ' selected' : ''}`}
                    type="button"
                    key={patient._id}
                    onClick={() => setSelectedPatientId(patient._id)}
                    aria-pressed={selectedPatientId === patient._id}
                  >
                    <span><strong>{patient.name}</strong><small>{patient.email}</small></span>
                    <span className="doctor-patient-count">
                      {(histories[patient._id] || []).length} check-ins
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {selectedPatient && (
            <section className="doctor-patient-details" aria-labelledby="selected-patient-title">
              <div className="history-heading">
                <div>
                  <span className="dashboard-kicker">PATIENT DETAILS</span>
                  <h2 id="selected-patient-title">{selectedPatient.name}</h2>
                  <p>{selectedPatient.email}</p>
                </div>
                <span className="history-count">{selectedCheckIns.length} check-ins</span>
              </div>
              <DoctorPatientTrends patientName={selectedPatient.name} checkIns={selectedCheckIns} />
              <DoctorPatientHistory checkIns={selectedCheckIns} />
            </section>
          )}

          <section className="doctor-flagged" id="doctor-flagged-section" aria-labelledby="flagged-title">
            <div className="history-heading">
              <div>
                <span className="dashboard-kicker">DEMO ATTENTION RULE</span>
                <h2 id="flagged-title">Flagged records</h2>
                <p>Latest flagged records returned by the doctor API (up to 50).</p>
              </div>
              <span className="history-count">{flagged.length} shown</span>
            </div>
            {flagged.length === 0 ? (
              <div className="history-empty">No flagged records are available.</div>
            ) : (
              <div className="history-list">
                {flagged.map((record) => {
                  const patient = record.patient
                  return (
                    <article className="history-item" key={record._id}>
                      <div className="history-item-main">
                        <div className="history-item-top">
                          <span className="history-date">{patient?.name || 'Patient unavailable'}</span>
                          <span className="attention-badge">Demo attention flag</span>
                        </div>
                        <p className="history-detail">{patient?.email || 'No email provided'}</p>
                        <div className="history-metrics">
                          <span><strong>Pain</strong> {record.painLevel}/10</span>
                          <span><strong>Temperature</strong> {record.temperature} °C</span>
                          <span><strong>Date</strong> {formatDate(record.date)}</span>
                        </div>
                        <p className="history-detail"><strong>Demo-rule reason:</strong> {getFlagReason(record)}</p>
                      </div>
                      {patient?._id && (
                        <button
                          className="doctor-view-patient"
                          type="button"
                          onClick={() => {
                            setSelectedPatientId(patient._id)
                            document.getElementById('selected-patient-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                          }}
                        >
                          View patient
                        </button>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  )
}
