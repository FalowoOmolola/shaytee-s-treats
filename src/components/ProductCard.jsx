import { photo } from '../data/products'
import { useCart } from '../context/useCart'
import { Link } from 'react-router'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  return <article className="product-card"><div className="product-image"><Link className="product-image-link" to={`/catalog/${product.id}`} aria-label={`View ${product.name} details`}><img src={photo(product.image, 720)} alt={product.name} /></Link><span className="product-label">{product.label}</span><button aria-label={`Add ${product.name} to bag`} onClick={() => addItem(product)}>+</button></div><div className="product-meta"><div><Link className="product-title-link" to={`/catalog/${product.id}`}><h3>{product.name}</h3></Link><span>{product.category} · {product.size}</span></div><strong>{product.price}</strong></div><button className="add-to-bag" onClick={() => addItem(product)}>ADD TO BAG <span>↗</span></button></article>
}
