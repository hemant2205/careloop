import { useState } from 'react'
import { Activity, Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { createCheckIn, deleteCheckIn, updateCheckIn } from '../services/checkInService'

const emptyForm = {
  painLevel: '',
  temperature: '',
  medicationTaken: 'true',
  symptoms: '',
  notes: '',
}

function getRequestError(error) {
  const validationErrors = error.response?.data?.errors
  if (Array.isArray(validationErrors) && validationErrors.length) {
    return validationErrors.map((item) => item.message).join(' ')
  }
  return error.response?.data?.message || 'Unable to save this check-in. Please try again.'
}

function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function CheckInManager({ checkIns, onRefresh }) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setFormError('')
  }

  function validate() {
    const painLevel = Number(form.painLevel)
    const temperature = Number(form.temperature)
    if (!Number.isInteger(painLevel) || painLevel < 1 || painLevel > 10) {
      return 'Pain level must be a whole number from 1 to 10.'
    }
    if (!Number.isFinite(temperature) || temperature < 34 || temperature > 43) {
      return 'Temperature must be between 34 and 43 °C.'
    }
    if (!['true', 'false'].includes(form.medicationTaken)) {
      return 'Select whether you took your medication.'
    }
    if (form.notes.length > 500) {
      return 'Notes must be 500 characters or fewer.'
    }
    return ''
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setFormError('')
  }

  function startEditing(checkIn) {
    setEditingId(checkIn._id)
    setForm({
      painLevel: String(checkIn.painLevel),
      temperature: String(checkIn.temperature),
      medicationTaken: String(Boolean(checkIn.medicationTaken)),
      symptoms: (checkIn.symptoms || []).join(', '),
      notes: checkIn.notes || '',
    })
    setFormError('')
    setActionError('')
    document.getElementById('checkin-form-heading')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setActionError('')
    const validationMessage = validate()
    if (validationMessage) {
      setFormError(validationMessage)
      return
    }

    const payload = {
      painLevel: Number(form.painLevel),
      temperature: Number(form.temperature),
      medicationTaken: form.medicationTaken === 'true',
      symptoms: form.symptoms.split(',').map((symptom) => symptom.trim()).filter(Boolean),
      notes: form.notes.trim(),
    }

    setIsSubmitting(true)
    try {
      if (editingId) {
        await updateCheckIn(editingId, payload)
      } else {
        await createCheckIn(payload)
      }
      resetForm()
      await onRefresh()
    } catch (error) {
      setActionError(getRequestError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(checkIn) {
    const confirmed = window.confirm('Delete this check-in? This action cannot be undone.')
    if (!confirmed) return

    setActionError('')
    try {
      await deleteCheckIn(checkIn._id)
      if (editingId === checkIn._id) resetForm()
      await onRefresh()
    } catch (error) {
      setActionError(getRequestError(error))
    }
  }

  return (
    <div className="checkin-workspace">
      <section className="checkin-panel" aria-labelledby="checkin-form-heading">
        <div className="checkin-panel-heading">
          <span className="dashboard-card-icon"><Plus size={20} /></span>
          <div>
            <h2 id="checkin-form-heading">{editingId ? 'Edit check-in' : 'Daily check-in'}</h2>
            <p>Share a quick update about how you’re feeling.</p>
          </div>
        </div>
        <form className="checkin-form" onSubmit={handleSubmit} noValidate>
          <div className="checkin-form-grid">
            <div className="checkin-field">
              <label htmlFor="painLevel">Pain level <span>(1–10)</span></label>
              <input
                id="painLevel"
                name="painLevel"
                type="number"
                min="1"
                max="10"
                step="1"
                inputMode="numeric"
                value={form.painLevel}
                onChange={updateField}
                required
              />
            </div>
            <div className="checkin-field">
              <label htmlFor="temperature">Temperature <span>(°C)</span></label>
              <input
                id="temperature"
                name="temperature"
                type="number"
                min="34"
                max="43"
                step="0.1"
                inputMode="decimal"
                value={form.temperature}
                onChange={updateField}
                required
              />
            </div>
            <div className="checkin-field">
              <label htmlFor="medicationTaken">Medication taken?</label>
              <select
                id="medicationTaken"
                name="medicationTaken"
                value={form.medicationTaken}
                onChange={updateField}
                required
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="checkin-field">
              <label htmlFor="symptoms">Symptoms <span>(comma separated)</span></label>
              <input
                id="symptoms"
                name="symptoms"
                type="text"
                value={form.symptoms}
                onChange={updateField}
                placeholder="e.g. headache, fatigue"
              />
            </div>
            <div className="checkin-field checkin-field-wide">
              <label htmlFor="notes">Notes <span>({form.notes.length}/500)</span></label>
              <textarea
                id="notes"
                name="notes"
                rows="3"
                maxLength="500"
                value={form.notes}
                onChange={updateField}
                placeholder="Anything else you’d like your care team to know?"
              />
            </div>
          </div>
          {formError && <p className="checkin-inline-error" role="alert">{formError}</p>}
          {actionError && <p className="checkin-inline-error" role="alert">{actionError}</p>}
          <div className="checkin-form-actions">
            {editingId && (
              <button className="checkin-cancel" type="button" onClick={resetForm} disabled={isSubmitting}>
                <X size={15} /> Cancel edit
              </button>
            )}
            <button className="checkin-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><Activity className="loading-icon" size={16} /> Saving...</> : <><Check size={16} /> {editingId ? 'Save changes' : 'Save check-in'}</>}
            </button>
          </div>
        </form>
      </section>

      <section className="checkin-history" id="check-in-history-heading" aria-labelledby="checkin-history-title">
        <div className="history-heading">
          <div>
            <span className="dashboard-kicker">YOUR RECORDS</span>
            <h2 id="checkin-history-title">Check-in history</h2>
            <p>Your latest updates are shown first.</p>
          </div>
          <span className="history-count">{checkIns.length} total</span>
        </div>
        <p className="attention-disclaimer">
          Attention flags use a simple demo rule only and are not a medical diagnosis.
        </p>
        {checkIns.length === 0 ? (
          <div className="history-empty">No check-ins yet. Your updates will appear here.</div>
        ) : (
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
                  {checkIn.symptoms?.length > 0 && (
                    <p className="history-detail"><strong>Symptoms:</strong> {checkIn.symptoms.join(', ')}</p>
                  )}
                  {checkIn.notes && <p className="history-detail"><strong>Notes:</strong> {checkIn.notes}</p>}
                </div>
                <div className="history-actions">
                  <button type="button" onClick={() => startEditing(checkIn)} aria-label="Edit check-in">
                    <Pencil size={15} /> <span>Edit</span>
                  </button>
                  <button type="button" className="history-delete" onClick={() => handleDelete(checkIn)} aria-label="Delete check-in">
                    <Trash2 size={15} /> <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
