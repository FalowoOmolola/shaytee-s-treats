import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/firebase'
import ProductEditor from '../components/ProductEditor'
import { photo } from '../data/products'
import { formatNaira } from '../context/useCart'
import { useProducts } from '../context/useProducts'
import { useAuth } from '../context/useAuth'

export default function AdminPage() {
  const { products, isLoading, error: productError, createProduct, updateProduct, deleteProduct } = useProducts()
  const { user, isReady } = useAuth()
  const [editing, setEditing] = useState(null)
  const [isCreating, setIsCreating] = useState(false)
  const [message, setMessage] = useState('')
  const [orders, setOrders] = useState([])
  const [messages, setMessages] = useState([])
  const [orderError, setOrderError] = useState('')
  const [messageError, setMessageError] = useState('')

  useEffect(() => {
    if (user?.role !== 'admin') return
    const unsubscribeOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snapshot) => {
      setOrders(snapshot.docs.map((entry) => {
        const data = entry.data()
        return { id: entry.id, ...data, createdAt: data.createdAt?.toDate?.().toISOString() || '' }
      }))
      setOrderError('')
    }, (error) => setOrderError(error.message))
    const unsubscribeMessages = onSnapshot(query(collection(db, 'messages'), orderBy('createdAt', 'desc')), (snapshot) => {
      setMessages(snapshot.docs.map((entry) => {
        const data = entry.data()
        return { id: entry.id, ...data, createdAt: data.createdAt?.toDate?.().toISOString() || '' }
      }))
      setMessageError('')
    }, (error) => setMessageError(error.message))
    return () => { unsubscribeOrders(); unsubscribeMessages() }
  }, [user?.id, user?.role])

  const saveProduct = (values) => {
    const action = isCreating ? createProduct(values) : updateProduct(editing.id, values)
    action.then(() => {
      setEditing(null)
      setIsCreating(false)
      setMessage(isCreating ? 'Product added to the catalog.' : 'Product details updated.')
    }).catch((error) => setMessage(error.message))
  }

  const removeProduct = (product) => {
    if (!window.confirm(`Remove “${product.name}” from the catalog?`)) return
    deleteProduct(product.id).then(() => setMessage(`${product.name} was removed from the catalog.`)).catch((error) => setMessage(error.message))
  }

  if (!isReady) return <main className="inner-page admin-page"><p>Loading admin access…</p></main>
  if (user?.role !== 'admin') return <main className="inner-page admin-page"><section className="admin-locked"><span className="eyebrow">ADMIN ACCESS</span><h1>Sign in to manage <em>Shaytee’s.</em></h1><p>This area is for store administrators.</p><Link className="solid-button" to="/admin/login">ADMIN SIGN IN ↗</Link></section></main>

  const changeOrderStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status })
      setOrderError('')
    } catch (error) { setOrderError(error.message) }
  }

  const changeMessageStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, 'messages', id), { status })
      setMessageError('')
    } catch (error) { setMessageError(error.message) }
  }

  return <main className="inner-page admin-page"><div className="admin-title"><div><span className="eyebrow">SHAYTEE’S STORE MANAGEMENT</span><h1>Admin <em>dashboard.</em></h1><p>Manage the products customers see in the catalog.</p></div><Link className="outline-button" to="/home">VIEW STOREFRONT ↗</Link></div><div className="admin-stats"><div><span>PRODUCTS</span><strong>{products.length.toString().padStart(2, '0')}</strong></div><div><span>CAKES</span><strong>{products.filter((product) => product.category === 'Cakes').length.toString().padStart(2, '0')}</strong></div><div><span>ORDERS</span><strong>{orders.length.toString().padStart(2, '0')}</strong></div></div><section className="admin-catalog"><div className="admin-list-heading"><div><span className="eyebrow">YOUR CURRENT MENU</span><h2>Products</h2></div><button className="solid-button" onClick={() => { setIsCreating(true); setEditing(null); setMessage('') }}>+ ADD PRODUCT</button></div>{message && <p className="admin-message" role="status">{message}</p>}{productError && <p className="admin-message" role="alert">{productError}</p>}{isLoading ? <div className="admin-empty">Loading products…</div> : products.length === 0 ? <div className="admin-empty">No products yet. Add a product to start your catalog.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>BADGE</th><th>ACTIONS</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><div className="admin-product"><img src={photo(product.image, 140)} alt="" /><div><strong>{product.name}</strong><span>{product.size}</span></div></div></td><td>{product.category}</td><td>{formatNaira(product.priceValue)}</td><td><span className="admin-badge">{product.label}</span></td><td><div className="admin-actions"><button onClick={() => { setEditing(product); setIsCreating(false); setMessage('') }}>EDIT</button><button className="delete-action" onClick={() => removeProduct(product)}>DELETE</button></div></td></tr>)}</tbody></table></div>}</section><section className="admin-catalog admin-orders"><div className="admin-list-heading"><div><span className="eyebrow">CUSTOMER REQUESTS</span><h2>Orders</h2></div></div>{orderError && <p className="admin-message">{orderError}</p>}{orders.length === 0 ? <div className="admin-empty">No customer orders yet.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td>#{order.id}<span className="admin-order-date">{new Date(order.createdAt).toLocaleDateString()}</span></td><td><strong>{order.customer.name}</strong><span className="admin-order-date">{order.customer.email} · {order.customer.phone}</span></td><td>{order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</td><td>{formatNaira(order.total)}</td><td><select className="order-status" aria-label={`Update order ${order.id} status`} value={order.status} onChange={(event) => { void changeOrderStatus(order.id, event.target.value) }}><option value="new">New</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table></div>}</section><section className="admin-catalog admin-orders"><div className="admin-list-heading"><div><span className="eyebrow">CONTACT FORM INBOX</span><h2>Customer messages</h2></div></div>{messageError && <p className="admin-message" role="alert">{messageError}</p>}{messages.length === 0 ? <div className="admin-empty">No messages yet. Messages sent from the Contact page will appear here.</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>FROM</th><th>MESSAGE</th><th>RECEIVED</th><th>STATUS</th></tr></thead><tbody>{messages.map((entry) => <tr key={entry.id}><td><strong>{entry.name}</strong><span className="admin-order-date">{entry.email}{entry.phone ? ` · ${entry.phone}` : ''}</span></td><td className="admin-message-body">{entry.message}</td><td>{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : 'Just now'}</td><td><select className="order-status" aria-label={`Update message from ${entry.name}`} value={entry.status} onChange={(event) => { void changeMessageStatus(entry.id, event.target.value) }}><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option></select></td></tr>)}</tbody></table></div>}</section>{(isCreating || editing) && <div className="admin-overlay" onClick={() => { setIsCreating(false); setEditing(null) }}><div onClick={(event) => event.stopPropagation()}><ProductEditor key={editing?.id ?? 'new'} product={editing} onSave={saveProduct} onCancel={() => { setIsCreating(false); setEditing(null) }} /></div></div>}</main>
}
