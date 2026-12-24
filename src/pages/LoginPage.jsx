import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function LoginPage({ adminOnly = false }) {
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice('')
    setIsSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      const email = String(form.get('email') || '').trim().toLowerCase()
      const user = await login(email, form.get('password'))
      if (adminOnly && user.role !== 'admin') {
        await logout()
        setNotice(user.roleCheckError
          ? `Firebase could not verify admin access (${user.roleCheckError}). Confirm the published rules allow your account to read its admin record.`
          : `This Firebase UID does not have an admin record: ${user.id}. Create a document in the admins collection using this exact UID, then sign in again.`)
        return
      }
      navigate(user.role === 'admin' ? '/admin' : '/home')
    } catch (error) {
      const messages = {
        'auth/invalid-email': 'That email address does not look right. Check it and try again.',
        'auth/user-not-found': 'We could not find an account with that email. Check the address or create an account first.',
        'auth/invalid-credential': 'The email or password is incorrect. If you are new to Shaytee’s, create an account first.',
        'auth/wrong-password': 'The password is incorrect. Try again or reset your password.',
        'auth/too-many-requests': 'There have been too many attempts. Please wait a little and try again.',
        'auth/network-request-failed': 'Could not connect right now. Check your internet connection and try again.',
      }
      setNotice(messages[error.code] || 'We could not sign you in. Check your email and password, then try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return <main className="inner-page login-page"><section className="login-card"><div className="login-art"><span className="eyebrow">{adminOnly ? 'STORE MANAGEMENT' : 'A LITTLE HELLO'}</span><h1>{adminOnly ? <>Welcome<br />back, <em>boss.</em></> : <>Welcome<br />back, <em>sweet one.</em></>}</h1><p>{adminOnly ? 'Sign in to manage the Shaytee’s catalog and orders.' : 'Your next favourite treat is just around the corner.'}</p></div><div className="login-form-wrap"><span className="eyebrow">{adminOnly ? 'ADMINISTRATOR ACCESS' : 'YOUR SHAYTEE’S ACCOUNT'}</span><h2>{adminOnly ? 'Admin sign in' : 'Sign in'}</h2><p>{adminOnly ? 'Use the administrator email and password configured for the local API.' : 'Keep your details close for your next celebration.'}</p><form onSubmit={handleSubmit}><label htmlFor="email">EMAIL ADDRESS</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required /><label htmlFor="password">PASSWORD</label><input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" minLength="8" required /><div className="forgot-link-row"><Link to="/forgot-password">Forgot password?</Link></div><button className="solid-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'SIGNING IN…' : adminOnly ? 'ADMIN SIGN IN' : 'SIGN IN'} <span>↗</span></button></form>{notice && <p className="login-notice" role="status">{notice}</p>}{!adminOnly && <div className="login-bottom"><span>New around here?</span><Link to="/signup">Create an account ↗</Link></div>}</div></section></main>
}
