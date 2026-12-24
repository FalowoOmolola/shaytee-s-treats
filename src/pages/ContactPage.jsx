import { useState } from 'react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/firebase'

const initialForm = { name: '', email: '', phone: '', message: '' }

export default function ContactPage() {
  const [form, setForm] = useState(initialForm)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    setError('')
    try {
      await addDoc(collection(db, 'messages'), {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        status: 'new',
        createdAt: serverTimestamp(),
      })
      setForm(initialForm)
      setNotice('Your message is with us. We’ll be in touch soon.')
    } catch (requestError) {
      setError(`We couldn’t send your message: ${requestError.message}`)
    } finally {
      setBusy(false)
    }
  }

  return <main className="inner-page contact-page"><span className="eyebrow">WE’RE JUST A MESSAGE AWAY</span><h1>Let’s make it <em>sweet.</em></h1><p className="inner-lede">Have a celebration coming up, a custom idea, or just a question? Send us a note and we’ll get back to you.</p><div className="contact-panel"><div><span className="eyebrow">ORDERS & ENQUIRIES</span><h2>Tell us what<br />you’re <em>dreaming of.</em></h2><p>Share your date, the occasion, and any ideas you have. We’ll help you find the right treat.</p><span className="contact-location">LAGOS, NIGERIA · BAKED FRESH TO ORDER</span></div><form className="contact-form" onSubmit={submit}><label htmlFor="contact-name">YOUR NAME</label><input id="contact-name" name="name" value={form.name} onChange={update} autoComplete="name" required maxLength="100" /><label htmlFor="contact-email">EMAIL ADDRESS</label><input id="contact-email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" required maxLength="200" /><label htmlFor="contact-phone">PHONE NUMBER <span>(OPTIONAL)</span></label><input id="contact-phone" name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" maxLength="40" /><label htmlFor="contact-message">YOUR MESSAGE</label><textarea id="contact-message" name="message" value={form.message} onChange={update} rows="5" required maxLength="2500" placeholder="Tell us a little about what you have in mind…" /><button className="solid-button" type="submit" disabled={busy}>{busy ? 'SENDING…' : 'SEND YOUR MESSAGE'} <span>↗</span></button>{notice && <p className="contact-feedback" role="status">{notice}</p>}{error && <p className="contact-feedback contact-error" role="alert">{error}</p>}</form></div></main>
}
