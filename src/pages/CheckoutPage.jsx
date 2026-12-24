import { useState } from 'react'
import { Link } from 'react-router'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/firebase'
import { formatNaira, useCart } from '../context/useCart'
import { useAuth } from '../context/useAuth'

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const [notice, setNotice] = useState('')
  const [order, setOrder] = useState(null)
  const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    if (!user) {
      setNotice('Please sign in or create an account before placing an order.')
      return
    }
    setBusy(true)
    setNotice('')
    const form = new FormData(event.currentTarget)
    try {
      const orderData = { userId: user.id, customer: { name: form.get('name'), email: form.get('email'), phone: form.get('phone'), note: form.get('note') }, items: items.map((item) => ({ productId: String(item.id), name: item.name, quantity: item.quantity, unitPrice: item.priceValue })), total: subtotal, status: 'new', createdAt: serverTimestamp() }
      const orderReference = await addDoc(collection(db, 'orders'), orderData)
      clearCart()
      setOrder({ id: orderReference.id })
    } catch (requestError) {
      setNotice(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  if (order) return <main className="inner-page checkout-page"><section className="order-success"><span className="eyebrow">THANK YOU, YOUR ORDER IS IN</span><h1>Something <em>lovely</em><br />is on the way.</h1><p>Your order reference is <strong>#{order.id}</strong>. Shaytee’s will reach out to confirm your order and delivery details.</p><Link className="solid-button" to="/home">BACK TO THE STOREFRONT ↗</Link></section></main>

  return <main className="inner-page checkout-page"><Link className="back-link" to="/catalog">← KEEP BROWSING</Link><span className="eyebrow">ALMOST TIME FOR SOMETHING SWEET</span><h1>Place your <em>order.</em></h1>{items.length === 0 ? <section className="checkout-empty"><p>Your bag is empty.</p><Link className="solid-button" to="/catalog">EXPLORE THE MENU ↗</Link></section> : <div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><h2>Your details</h2><p>We’ll contact you to confirm delivery and payment.</p><label htmlFor="order-name">FULL NAME</label><input id="order-name" name="name" defaultValue={user?.name || ''} autoComplete="name" required minLength="2" /><label htmlFor="order-email">EMAIL</label><input id="order-email" name="email" type="email" defaultValue={user?.email || ''} autoComplete="email" required /><label htmlFor="order-phone">PHONE NUMBER</label><input id="order-phone" name="phone" type="tel" autoComplete="tel" placeholder="+234 …" required minLength="7" /><label htmlFor="order-note">ORDER NOTES <span>(OPTIONAL)</span></label><textarea id="order-note" name="note" rows="3" placeholder="Delivery date, message on the cake, or other details" /><button className="solid-button" type="submit" disabled={busy}>{busy ? 'PLACING ORDER…' : 'PLACE ORDER'} <span>↗</span></button>{notice && <p className="login-notice" role="status">{notice} {!user && <Link to="/login">Sign in ↗</Link>}</p>}</form><aside className="checkout-summary"><span className="eyebrow">YOUR BAG</span><h2>Order summary</h2>{items.map((item) => <div className="checkout-line" key={item.id}><span>{item.quantity} × {item.name}</span><strong>{formatNaira(item.priceValue * item.quantity)}</strong></div>)}<div className="checkout-total"><span>Subtotal</span><strong>{formatNaira(subtotal)}</strong></div><small>Delivery fee and payment are arranged directly with Shaytee’s after your order is received.</small></aside></div>}</main>
}
