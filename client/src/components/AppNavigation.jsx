import { Activity, LogOut, UserRound } from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppNavigation() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isDoctor = user?.role === 'doctor'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  function navigateToCheckIns(event) {
    if (isDoctor) return
    event.preventDefault()
    if (location.pathname !== '/patient') {
      navigate('/patient')
      window.setTimeout(() => {
        document.getElementById('check-in-history-heading')?.scrollIntoView({ behavior: 'smooth' })
      }, 0)
      return
    }
    document.getElementById('check-in-history-heading')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className="app-header">
      <a className="brand app-brand" href={`/${user?.role || 'patient'}`}>
        <span className="brand-mark"><Activity size={21} /></span>
        <span>careloop</span>
      </a>
      <nav className="app-nav" aria-label="Main navigation">
        {isDoctor ? (
          <>
            <NavLink to="/doctor" end>Overview</NavLink>
            <NavLink to="/doctor/patients">My patients</NavLink>
            <NavLink to="/doctor/flagged">Flagged records</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/patient" end>Overview</NavLink>
            <NavLink to="/patient#check-in-history-heading" onClick={navigateToCheckIns}>
              My check-ins
            </NavLink>
          </>
        )}
      </nav>
      <div className="app-account">
        <span className="account-avatar"><UserRound size={17} /></span>
        <span className="account-name">{user?.name || 'Account'}<small>{isDoctor ? 'Doctor' : 'Patient'}</small></span>
        <button className="logout-button" type="button" onClick={handleLogout} aria-label="Sign out">
          <LogOut size={17} />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  )
}
