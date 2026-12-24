import { useCallback, useEffect, useMemo, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/firebase'
import { products as seedProducts } from '../data/products'
import { useAuth } from './useAuth'
import { ProductContext } from './productStore'

function productFromDocument(snapshot) {
  return { id: snapshot.id, ...snapshot.data() }
}

export default function ProductProvider({ children }) {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshProducts = useCallback(async () => {
    const snapshot = await getDocs(collection(db, 'products'))
    setProducts(snapshot.docs.map(productFromDocument))
    setError('')
  }, [])

  useEffect(() => {
    let active = true
    const unsubscribe = onSnapshot(collection(db, 'products'), async (snapshot) => {
      if (active) {
        setProducts(snapshot.docs.map(productFromDocument))
        setIsLoading(false)
        setError('')
      }
      if (snapshot.empty && user?.role === 'admin') {
        try {
          await Promise.all(seedProducts.map((product) => setDoc(doc(db, 'products', String(product.id)), Object.fromEntries(Object.entries(product).filter(([key]) => key !== 'id')))))
        } catch (seedError) {
          if (active) setError(seedError.message)
        }
      }
    }, (snapshotError) => {
      if (active) {
        setError(snapshotError.message)
        setIsLoading(false)
      }
    })
    return () => { active = false; unsubscribe() }
  }, [user?.role])

  const createProduct = useCallback(async (product) => {
    const reference = await addDoc(collection(db, 'products'), product)
    const saved = { id: reference.id, ...product }
    setProducts((current) => [...current, saved])
    return saved
  }, [])
  const updateProduct = useCallback(async (id, updates) => {
    await updateDoc(doc(db, 'products', String(id)), updates)
    const updated = { id: String(id), ...updates }
    setProducts((current) => current.map((item) => item.id === String(id) ? { ...item, ...updates } : item))
    return updated
  }, [])
  const deleteProduct = useCallback(async (id) => {
    await deleteDoc(doc(db, 'products', String(id)))
    setProducts((current) => current.filter((item) => item.id !== String(id)))
  }, [])

  const value = useMemo(() => ({ products, isLoading, error, refreshProducts, createProduct, updateProduct, deleteProduct }), [products, isLoading, error, refreshProducts, createProduct, updateProduct, deleteProduct])
  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
}
