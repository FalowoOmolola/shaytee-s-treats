import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function SignupPage() {
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()
  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    if (form.elements['signup-password'].value !== form.elements['signup-confirm'].value) {
      form.elements['signup-confirm'].setCustomValidity('Please make sure both passwords match.')
      form.elements['signup-confirm'].reportValidity()
      return
    }
    form.elements['signup-confirm'].setCustomValidity('')
    setNotice('')
    setIsSubmitting(true)
    try {
      await signup(form.elements['signup-name'].value, form.elements['signup-email'].value, form.elements['signup-password'].value)
      navigate('/home')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return <main className="inner-page login-page"><section className="login-card signup-card"><div className="login-art"><span className="eyebrow">SAVE ROOM FOR SOMETHING SWEET</span><h1>Come on in,<br /><em>lovely.</em></h1><p>Make your next celebration a little sweeter.</p></div><div className="login-form-wrap"><span className="eyebrow">JOIN THE SHAYTEE’S FAMILY</span><h2>Create account</h2><p>Sign up to make your next order feel easy.</p><form onSubmit={handleSubmit}><label htmlFor="signup-name">YOUR NAME</label><input id="signup-name" type="text" autoComplete="name" placeholder="How should we call you?" required /><label htmlFor="signup-email">EMAIL ADDRESS</label><input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com" required /><label htmlFor="signup-password">CREATE PASSWORD</label><input id="signup-password" type="password" autoComplete="new-password" placeholder="At least 8 characters" minLength="8" required /><label htmlFor="signup-confirm">CONFIRM PASSWORD</label><input id="signup-confirm" type="password" autoComplete="new-password" placeholder="Type it once more" minLength="8" required onChange={(event) => event.currentTarget.setCustomValidity('')} /><button className="solid-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'CREATING…' : 'CREATE ACCOUNT'} <span>↗</span></button></form>{notice && <p className="login-notice" role="status">{notice}</p>}<div className="login-bottom"><span>Already have an account?</span><Link to="/login">Sign in ↗</Link></div></div></section></main>
}
