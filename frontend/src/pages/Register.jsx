
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Register.css'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: ''
  })

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    setMessage('')
    setMessageType('')
    setLoading(true)

    try {
      const response = await fetch(
        'https://reusehub-production.up.railway.app/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      )

      const responseText = await response.text()
      let data = {}

      if (responseText) {
        try {
          data = JSON.parse(responseText)
        } catch {
          data = { message: responseText }
        }
      }

      if (!response.ok) {
        const errorMessage = [
          data.message,
          data.error,
          responseText
        ].filter(Boolean).join(' ').toLowerCase()

        if (
          errorMessage.includes('already registered') ||
          errorMessage.includes('already exists') ||
          errorMessage.includes('duplicate') ||
          errorMessage.includes('unique constraint')
        ) {
          setMessage('You have already registered. Please login.')
          setMessageType('error')
          return
        }

        throw new Error(
          data.message || data.error ||
          'Registration failed. Please try again.'
        )
      }

      setMessage('Registration successful! Redirecting to login...')
      setMessageType('success')

      setTimeout(() => {
        navigate('/login')
      }, 1800)

    } catch (error) {
      setMessage(error.message || 'Something went wrong. Please try again.')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>

        <h1>Create Account</h1>

        <p className="register-subtitle">
          Register to start sharing resources with your community.
        </p>

        <form onSubmit={handleSubmit}>

          <label htmlFor="register-name">Full Name</label>
          <input
            id="register-name"
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="register-email">Email Address</label>
          <input
            id="register-email"
            type="email"
            name="email"
            placeholder="Enter your email address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="register-department">Department</label>
          <input
            id="register-department"
            type="text"
            name="department"
            placeholder="Enter your department"
            value={formData.department}
            onChange={handleChange}
            required
          />

          <label htmlFor="register-password">Password</label>

          <div className="password-input-wrapper">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a15 15 0 01-3 3.8" />
                  <path d="M6.2 6.2C3.5 8 2 12 2 12s4 7 10 7a10 10 0 004-.8" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          <p className="password-hint">
            Password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        {message && (
          <div
            className={`register-message ${messageType}`}
            role="status"
            aria-live="polite"
          >
            {message === 'You have already registered. Please login.' ? (
              <>
                You have already registered. Please <Link to="/login">Login</Link>.
              </>
            ) : (
              message
            )}
          </div>
        )}

        <p className="login-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  )
}

export default Register
