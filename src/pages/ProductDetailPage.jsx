import { Link, useParams } from 'react-router'
import { useState } from 'react'
import ProductGrid from '../components/ProductGrid'
import { photo } from '../data/products'
import { useCart } from '../context/useCart'
import { useProducts } from '../context/useProducts'

export default function ProductDetailPage() {
  const { productId } = useParams()
  const { products } = useProducts()
  const product = products.find((item) => String(item.id) === productId)
  const [quantity, setQuantity] = useState(1)
  const { addItem } = useCart()

  if (!product) return <main className="inner-page not-found"><span className="eyebrow">A LITTLE MIX-UP</span><h1>We can’t find <em>that treat.</em></h1><Link className="solid-button" to="/catalog">BACK TO THE CATALOG ↗</Link></main>

  const addSelected = () => addItem(product, quantity)
  const related = products.filter((item) => item.id !== product.id).slice(0, 3)

  return <main className="inner-page product-detail-page"><Link className="back-link" to="/catalog">← BACK TO THE CATALOG</Link><section className="detail-layout"><div className="detail-image"><img src={photo(product.image, 1100)} alt={product.name} /><span>{product.label}</span></div><div className="detail-copy"><span className="eyebrow">{product.category.toUpperCase()} · SHAYTEE’S FAVOURITE</span><h1>{product.name}</h1><strong className="detail-price">{product.price}</strong><p>{product.description}</p><div className="detail-facts"><div><span>SIZE</span><strong>{product.size}</strong></div><div><span>PREPARATION</span><strong>{product.preparation}</strong></div></div><div className="detail-buy"><div className="quantity-picker"><button aria-label="Decrease quantity" onClick={() => setQuantity((current) => Math.max(1, current - 1))}>−</button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity((current) => current + 1)}>+</button></div><button className="solid-button" onClick={addSelected}>ADD TO BAG · {`₦${(product.priceValue * quantity).toLocaleString('en-NG')}`} <span>↗</span></button></div><small className="detail-note">Every order is prepared fresh. We’ll confirm your delivery details when you place your order.</small></div></section><section className="related-products"><div className="section-title"><span>YOU MAY ALSO LOVE</span><Link to="/catalog">VIEW THE FULL MENU ↗</Link></div><ProductGrid items={related} /></section></main>
}
