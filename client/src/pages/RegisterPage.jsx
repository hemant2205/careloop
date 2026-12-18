import { useState } from 'react'
import { ArrowRight, LoaderCircle, Stethoscope, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AuthField from '../components/AuthField'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

const initialValues = { name: '', email: '', password: '', role: 'patient' }

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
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
    if (!values.name.trim()) nextErrors.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (values.password.length < 6) nextErrors.password = 'Use at least 6 characters.'
    if (!['patient', 'doctor'].includes(values.role)) nextErrors.role = 'Choose a role.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const user = await register({
        ...values,
        name: values.name.trim(),
        email: values.email.trim(),
      })
      navigate(`/${user.role}`, { replace: true })
    } catch (error) {
      const apiErrors = error.response?.data?.errors
      setMessage(
        apiErrors?.map((item) => item.message).join(' ') ||
        error.response?.data?.message ||
        'We could not connect. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Your care journey starts here"
      title="Create your account"
      description="A few details are all it takes to bring your care into one place."
      footer={<>Already have an account? <Link to="/login">Sign in <ArrowRight size={14} /></Link></>}
    >
      <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
        <AuthField
          id="name"
          label="Full name"
          value={values.name}
          onChange={updateField}
          placeholder="Your name"
          autoComplete="name"
          error={errors.name}
        />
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
          placeholder="At least 6 characters"
          autoComplete="new-password"
          error={errors.password}
        />
        <fieldset className="role-picker">
          <legend>I am joining as a</legend>
          <div className="role-options">
            <label className={`role-option${values.role === 'patient' ? ' selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="patient"
                checked={values.role === 'patient'}
                onChange={updateField}
              />
              <UserRound size={18} />
              <span>Patient</span>
            </label>
            <label className={`role-option${values.role === 'doctor' ? ' selected' : ''}`}>
              <input
                type="radio"
                name="role"
                value="doctor"
                checked={values.role === 'doctor'}
                onChange={updateField}
              />
              <Stethoscope size={18} />
              <span>Doctor</span>
            </label>
          </div>
          {errors.role && <span className="field-error">{errors.role}</span>}
        </fieldset>
        {message && <p className="form-alert" role="alert">{message}</p>}
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><LoaderCircle className="loading-icon" size={18} /> Creating account...</> : <>Create account <ArrowRight size={17} /></>}
        </button>
      </form>
    </AuthLayout>
  )
}
