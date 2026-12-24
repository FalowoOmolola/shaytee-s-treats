import ProductCard from './ProductCard'

export default function ProductGrid({ items }) {
  const availableItems = items.filter(Boolean)
  if (availableItems.length === 0) return null
  return <div className="product-grid">{availableItems.map((product) => <ProductCard key={product.id} product={product} />)}</div>
}
