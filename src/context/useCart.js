import { useContext } from 'react'
import { CartContext } from './cartStore'

export const formatNaira = (amount) => `₦${amount.toLocaleString('en-NG')}`

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
