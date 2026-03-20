import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    // Initialize from localStorage
    try {
      const savedCart = localStorage.getItem('cart')
      return savedCart ? JSON.parse(savedCart) : []
    } catch (error) {
      console.error('Failed to load cart:', error)
      return []
    }
  })

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (product, size, quantity = 1) => {
    // Validate inputs
    if (!product || !product.id || !size) {
      return { success: false, error: 'Invalid product or size' }
    }

    // Get available stock for this size
    const sizeStock = product.sizesWithStock?.find(sw => sw.size === size)?.stock ?? 0

    if (quantity > sizeStock) {
      return { success: false, error: `Only ${sizeStock} available` }
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(
        item => item.id === product.id && item.size === size
      )

      if (existingItem) {
        // Check if adding more would exceed stock
        const newQuantity = existingItem.quantity + quantity
        if (newQuantity > sizeStock) {
          return prevCart // Don't update, will return error
        }

        // Update quantity
        return prevCart.map(item =>
          item.id === product.id && item.size === size
            ? { ...item, quantity: newQuantity }
            : item
        )
      } else {
        // Add new item
        return [
          ...prevCart,
          {
            id: product.id,
            dbId: product.dbId,
            name: product.name,
            color: product.color,
            price: product.price,
            imageSrc: product.imageSrc,
            size,
            quantity,
          },
        ]
      }
    })

    return { success: true }
  }

  const removeFromCart = (productId, size) => {
    setCart(prevCart =>
      prevCart.filter(item => !(item.id === productId && item.size === size))
    )
  }

  const updateQuantity = (productId, size, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, size)
      return
    }

    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId && item.size === size
          ? { ...item, quantity }
          : item
      )
    )
  }

  const clearCart = () => {
    setCart([])
  }

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
