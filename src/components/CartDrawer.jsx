import { Link } from 'react-router'
import { formatNaira, useCart } from '../context/useCart'
import { photo } from '../data/products'

export default function CartDrawer() {
  const { items, subtotal, isOpen, setIsOpen, changeQuantity, removeItem } = useCart()
  if (!isOpen) return null
  return <div className="cart-backdrop" onClick={() => setIsOpen(false)}><aside className="cart-drawer" aria-label="Shopping cart" onClick={(event) => event.stopPropagation()}><div className="cart-heading"><div><span className="eyebrow">YOUR SWEET SELECTION</span><h2>Your bag <span>({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h2></div><button className="cart-close" aria-label="Close cart" onClick={() => setIsOpen(false)}>×</button></div>
    {items.length === 0 ? <div className="cart-empty"><span>♡</span><p>Your bag is waiting for something sweet.</p><button className="solid-button" onClick={() => setIsOpen(false)}>KEEP BROWSING</button></div> : <><div className="cart-items">{items.map((item) => <article className="cart-item" key={item.id}><img src={photo(item.image, 220)} alt="" /><div className="cart-item-info"><h3>{item.name}</h3><span>{item.category} · {item.price}</span><div className="cart-quantity"><button aria-label={`Reduce ${item.name} quantity`} onClick={() => changeQuantity(item.id, -1)}>−</button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => changeQuantity(item.id, 1)}>+</button><button className="remove-item" onClick={() => removeItem(item.id)}>Remove</button></div></div><strong>{formatNaira(item.priceValue * item.quantity)}</strong></article>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{formatNaira(subtotal)}</strong></div><p>Delivery is arranged when we confirm your order.</p><Link className="solid-button checkout-button" to="/checkout" onClick={() => setIsOpen(false)}>CONTINUE TO ORDER <span>↗</span></Link></div></>}
  </aside></div>
}
