import { useState } from 'react'

const emptyProduct = { name: '', category: 'Cakes', priceValue: '', image: 'photo-1578985545062-69928b1d9587', label: 'NEW', description: '', size: '6–8 slices', preparation: 'Please allow 48 hours for preparation.' }

export default function ProductEditor({ product, onSave, onCancel }) {
  const [form, setForm] = useState(() => product ? { ...product, priceValue: String(product.priceValue) } : { ...emptyProduct })
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    const priceValue = Number(form.priceValue)
    onSave({ ...form, priceValue, price: `₦${priceValue.toLocaleString('en-NG')}` })
  }

  return <form className="admin-editor" onSubmit={submit}><div className="admin-editor-heading"><div><span className="eyebrow">{product ? 'UPDATE THE DETAILS' : 'ADD SOMETHING NEW'}</span><h2>{product ? 'Edit product' : 'New product'}</h2></div><button type="button" className="admin-close" aria-label="Close editor" onClick={onCancel}>×</button></div><div className="admin-form-grid"><label>PRODUCT NAME<input name="name" value={form.name} onChange={update} required /></label><label>CATEGORY<select name="category" value={form.category} onChange={update}><option>Cakes</option><option>Cupcakes</option><option>Pastries</option><option>Gift boxes</option></select></label><label>PRICE (₦)<input name="priceValue" type="number" min="1" step="100" value={form.priceValue} onChange={update} required /></label><label>SIZE<input name="size" value={form.size} onChange={update} required /></label><label>IMAGE ID<input name="image" value={form.image} onChange={update} required /><small>Use an Unsplash photo ID, for example photo-1578985545062-69928b1d9587</small></label><label>BADGE<input name="label" value={form.label} onChange={update} /></label><label className="admin-description">DESCRIPTION<textarea name="description" value={form.description} onChange={update} rows="3" required /></label><label className="admin-description">PREPARATION NOTE<input name="preparation" value={form.preparation} onChange={update} required /></label></div><div className="admin-editor-actions"><button type="button" className="admin-secondary" onClick={onCancel}>CANCEL</button><button className="solid-button" type="submit">{product ? 'SAVE CHANGES' : 'ADD PRODUCT'} <span>↗</span></button></div></form>
}
