import { CalendarDays, ClipboardCheck, HeartPulse, RefreshCw } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import CheckInManager from '../components/CheckInManager'
import DashboardLayout from '../components/DashboardLayout'
import { useAuth } from '../context/AuthContext'
import { getCheckIns } from '../services/checkInService'
import '../components/dashboard.css'

const CheckInTrends = lazy(() => import('../components/CheckInTrends'))

export default function PatientDashboard() {
  const { user } = useAuth()
  const [checkIns, setCheckIns] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCheckIns = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const records = await getCheckIns()
      if (!Array.isArray(records)) {
        throw new Error('The check-in response was not a list.')
      }
      setCheckIns(records)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to load your check-ins. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCheckIns()
  }, [loadCheckIns])

  const summary = useMemo(() => {
    const total = checkIns.length
    const flagged = checkIns.filter((checkIn) => checkIn.flagged).length
    const averagePain = total
      ? (checkIns.reduce((sum, checkIn) => sum + Number(checkIn.painLevel || 0), 0) / total).toFixed(1)
      : '—'
    const latest = checkIns[0]
    return {
      total,
      flagged,
      averagePain,
      latestDate: latest?.date ? new Date(latest.date).toLocaleDateString() : 'No check-ins yet',
    }
  }, [checkIns])

  return (
    <DashboardLayout>
      <section className="dashboard-welcome">
        <span className="dashboard-kicker">PATIENT SPACE</span>
        <h1>Welcome back, {user?.name?.split(' ')[0] || 'there'}.</h1>
        <p>Your care journey, check-ins, and support — all in one place.</p>
      </section>
      {isLoading ? (
        <p className="dashboard-status" role="status">Loading your check-in summary...</p>
      ) : error ? (
        <div className="dashboard-error" role="alert">
          <p>{error}</p>
          <button type="button" className="dashboard-retry" onClick={loadCheckIns}>
            <RefreshCw size={15} /> Try again
          </button>
        </div>
      ) : (
      <section className="dashboard-cards" aria-label="Patient summary">
        <article className="dashboard-card">
          <span className="dashboard-card-icon"><ClipboardCheck size={21} /></span>
          <h2>{summary.total} check-in{summary.total === 1 ? '' : 's'}</h2>
          <p>Your updates recorded in CareLoop.</p>
          <span className="dashboard-card-link">Latest: {summary.latestDate}</span>
        </article>
        <article className="dashboard-card">
          <span className="dashboard-card-icon"><CalendarDays size={21} /></span>
          <h2>Average pain: {summary.averagePain}</h2>
          <p>Average pain level across your recorded check-ins.</p>
          <span className="dashboard-card-link">{summary.flagged} attention flag{summary.flagged === 1 ? '' : 's'}</span>
        </article>
        <article className="dashboard-card dashboard-card-accent">
          <span className="dashboard-card-icon"><HeartPulse size={21} /></span>
          <h2>{summary.total ? 'Your care timeline' : 'Start your care timeline'}</h2>
          <p>{summary.total
            ? 'Your check-in history helps you and your care team follow changes over time.'
            : 'Your check-in history and trends will appear here as you record updates.'}</p>
        </article>
      </section>
      )}
      {!isLoading && !error && (
        <Suspense fallback={<p className="dashboard-status" role="status">Loading your trends...</p>}>
          <CheckInTrends checkIns={checkIns} />
        </Suspense>
      )}
      {!isLoading && !error && (
        <CheckInManager checkIns={checkIns} onRefresh={loadCheckIns} />
      )}
    </DashboardLayout>
  )
}
