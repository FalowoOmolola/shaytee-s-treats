import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { forgotPassword } = useAuth()

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await forgotPassword(email)
      setNotice('If an account exists for that email, Firebase has sent a password reset link. Check your inbox.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return <main className="inner-page login-page"><section className="login-card"><div className="login-art"><span className="eyebrow">A SMALL RESET</span><h1>We’ll get you<br /><em>back to sweet.</em></h1><p>Let’s help you get back into your account.</p></div><div className="login-form-wrap"><span className="eyebrow">ACCOUNT RECOVERY</span><h2>Forgot password?</h2><p>Enter the email address you used to sign up and we’ll prepare a reset link.</p><form onSubmit={submit}><label htmlFor="reset-email">EMAIL ADDRESS</label><input id="reset-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /><button className="solid-button" type="submit" disabled={busy}>{busy ? 'PREPARING LINK…' : 'SEND RESET LINK'} <span>↗</span></button></form>{notice && <p className="login-notice" role="status">{notice}</p>}{error && <p className="login-notice login-error" role="alert">{error}</p>}<div className="login-bottom"><span>Remembered it?</span><Link to="/login">Back to sign in ↗</Link></div></div></section></main>
}
