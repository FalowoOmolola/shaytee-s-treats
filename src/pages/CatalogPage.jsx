import { useState } from 'react'
import ProductGrid from '../components/ProductGrid'
import { useProducts } from '../context/useProducts'

const categories = ['All treats', 'Cakes', 'Cupcakes', 'Pastries']
export default function CatalogPage() {
  const { products, error, isLoading } = useProducts()
  const [category, setCategory] = useState('All treats')
  const visible = category === 'All treats' ? products : products.filter((product) => product.category === category)
  return <main className="inner-page catalog-page"><span className="eyebrow">GOOD THINGS, MADE FRESH</span><h1>The <em>catalog.</em></h1><p className="inner-lede">Find your new favourite, or let us make something just for you.</p>{error && <p className="firebase-error" role="alert">Could not load the catalog: {error}</p>}<div className="catalog-filters">{categories.map((item) => <button className={category === item ? 'selected' : ''} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>{isLoading ? <p className="firebase-loading">Loading treats…</p> : <ProductGrid items={visible} />}{!isLoading && !error && visible.length === 0 && <p className="firebase-loading">No treats in this category yet.</p>}<div className="catalog-cta"><h2>Dreaming up something <em>custom?</em></h2><a className="solid-button" href="https://wa.me/" target="_blank" rel="noreferrer">LET’S TALK CAKE ↗</a></div></main>
}
