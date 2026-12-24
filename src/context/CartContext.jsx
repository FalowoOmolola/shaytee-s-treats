import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './cartStore'

const CART_KEY = 'shaytees-treats-cart'

function readSavedCart() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id !== undefined && Number.isInteger(item.quantity) && item.quantity > 0) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readSavedCart)
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(items)) } catch { /* Keep this session's cart in memory. */ }
  }, [items])

  const addItem = (product, quantity = 1) => {
    setItems((current) => {
      const found = current.find((item) => String(item.id) === String(product.id))
      if (found) return current.map((item) => String(item.id) === String(product.id) ? { ...item, ...product, quantity: item.quantity + quantity } : item)
      return [...current, { ...product, quantity }]
    })
    setIsOpen(true)
  }
  const changeQuantity = (id, difference) => setItems((current) => current.map((item) => String(item.id) === String(id) ? { ...item, quantity: item.quantity + difference } : item).filter((item) => item.quantity > 0))
  const removeItem = (id) => setItems((current) => current.filter((item) => String(item.id) !== String(id)))
  const clearCart = () => setItems([])
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.priceValue * item.quantity, 0)
  const value = useMemo(() => ({ items, count, subtotal, isOpen, setIsOpen, addItem, changeQuantity, removeItem, clearCart }), [items, count, subtotal, isOpen])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
