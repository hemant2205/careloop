import { useState } from 'react'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AuthField from '../components/AuthField'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setMessage('')
  }

  function validate() {
    const nextErrors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!values.password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const user = await login({ email: values.email.trim(), password: values.password })
      navigate(`/${user.role}`, { replace: true })
    } catch (error) {
      setMessage(error.response?.data?.message || 'We could not connect. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to CareLoop"
      description="Pick up where you left off and stay connected to your care."
      footer={<>New to CareLoop? <Link to="/register">Create an account <ArrowRight size={14} /></Link></>}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          id="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={updateField}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={updateField}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
        />
        {message && <p className="form-alert" role="alert">{message}</p>}
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><LoaderCircle className="loading-icon" size={18} /> Signing in...</> : <>Sign in <ArrowRight size={17} /></>}
        </button>
      </form>
    </AuthLayout>
  )
}
