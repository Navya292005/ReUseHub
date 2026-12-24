
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './ForgotPassword.css'

function ForgotPassword() {
  const [email, setEmail] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    alert('Password reset functionality will be connected next.')
  }

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <Link to="/login" className="forgot-back">
          ← Back to Login
        </Link>

        <h1>Forgot Password?</h1>

        <p className="forgot-subtitle">
          Don't worry! Enter your registered email address
          to reset your password.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <button type="submit">
            Continue
          </button>

        </form>

      </div>
    </div>
  )
}

export default ForgotPassword
