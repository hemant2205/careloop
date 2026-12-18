function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function getFlagReason(checkIn) {
  const reasons = []
  if (Number(checkIn.painLevel) >= 7) reasons.push('Pain at or above 7/10')
  if (Number(checkIn.temperature) >= 38) reasons.push('Temperature at or above 38 °C')
  return reasons.length ? reasons.join(' · ') : 'Flagged by the API demo rule'
}

export default function DoctorPatientHistory({ checkIns }) {
  if (checkIns.length === 0) {
    return <div className="history-empty">This patient has no check-ins yet.</div>
  }

  return (
    <section className="checkin-history" aria-labelledby="doctor-history-title">
      <div className="history-heading">
        <div>
          <span className="dashboard-kicker">PATIENT RECORDS</span>
          <h2 id="doctor-history-title">Complete check-in history</h2>
          <p>All check-ins returned by the doctor API, newest first.</p>
        </div>
        <span className="history-count">{checkIns.length} total</span>
      </div>
      <div className="history-list">
        {checkIns.map((checkIn) => (
          <article className="history-item" key={checkIn._id}>
            <div className="history-item-main">
              <div className="history-item-top">
                <time className="history-date" dateTime={checkIn.date || undefined}>
                  {formatDate(checkIn.date)}
                </time>
                {checkIn.flagged && <span className="attention-badge">Demo attention flag</span>}
              </div>
              <div className="history-metrics">
                <span><strong>Pain</strong> {checkIn.painLevel}/10</span>
                <span><strong>Temperature</strong> {checkIn.temperature} °C</span>
                <span><strong>Medication</strong> {checkIn.medicationTaken ? 'Taken' : 'Not taken'}</span>
              </div>
              {checkIn.flagged && (
                <p className="history-detail"><strong>Demo-rule reason:</strong> {getFlagReason(checkIn)}</p>
              )}
              {checkIn.symptoms?.length > 0 && (
                <p className="history-detail"><strong>Symptoms:</strong> {checkIn.symptoms.join(', ')}</p>
              )}
              {checkIn.notes && <p className="history-detail"><strong>Notes:</strong> {checkIn.notes}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
