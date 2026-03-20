import { useState, useEffect } from 'react'

export function useCart() {
  const [cart, setCart] = useState(() => {
    // Initialize from localStorage immediately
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

  /**
   * Validate quantity against available stock
   * Returns { valid: boolean, error?: string, availableStock?: number }
   */
  const validateQuantity = (availableStock, quantity) => {
    if (quantity <= 0) {
      return { valid: false, error: 'Quantity must be greater than 0' }
    }
    if (quantity > availableStock) {
      return {
        valid: false,
        error: `Only ${availableStock} available`,
        availableStock
      }
    }
    return { valid: true }
  }

  const addToCart = (product, size, quantity = 1, onError = null) => {
    // Validate product
    if (!product || !product.id) {
      const error = 'Invalid product'
      if (onError) onError(error)
      return false
    }

    // Validate size
    if (!size) {
      const error = 'Size is required'
      if (onError) onError(error)
      return false
    }

    // Get available stock for this size
    const sizeStock = product.sizesWithStock?.find(sw => sw.size === size)?.stock ?? product.stock ?? 0

    // Validate quantity
    const validation = validateQuantity(sizeStock, quantity)
    if (!validation.valid) {
      if (onError) onError(validation.error)
      return false
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(
        item => item.id === product.id && item.size === size
      )

      if (existingItem) {
        // Check if adding more would exceed stock
        const newQuantity = existingItem.quantity + quantity
        const quantityValidation = validateQuantity(sizeStock, newQuantity)
        if (!quantityValidation.valid) {
          if (onError) onError(quantityValidation.error)
          return prevCart
        }

        // Update quantity if item already in cart
        return prevCart.map(item =>
          item.id === product.id && item.size === size
            ? { ...item, quantity: newQuantity }
            : item
        )
      } else {
        // Add new item to cart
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

    return true
  }

  const removeFromCart = (productId, size) => {
    setCart(prevCart =>
      prevCart.filter(item => !(item.id === productId && item.size === size))
    )
  }

  const updateQuantity = (productId, size, quantity, onError = null) => {
    // Find the item to get its available stock
    const item = cart.find(i => i.id === productId && i.size === size)
    if (!item) {
      if (onError) onError('Item not found in cart')
      return false
    }

    if (quantity <= 0) {
      removeFromCart(productId, size)
      return true
    }

    // Note: We don't have real-time stock here, so we validate on backend during checkout
    // Frontend validation is best-effort only
    setCart(prevCart =>
      prevCart.map(i =>
        i.id === productId && i.size === size
          ? { ...i, quantity }
          : i
      )
    )

    return true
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

  /**
   * Validate entire cart against current stock levels
   * Fetches latest stock from backend
   */
  const validateCartOnLoad = async (onUnavailableItems = null) => {
    try {
      if (cart.length === 0) return true

      // Fetch current products to get stock levels
      const response = await fetch('http://localhost:4000/api/products')
      const data = await response.json()

      if (!data.ok || !data.products) {
        console.error('Failed to fetch products for validation')
        return true // Don't block on fetch error
      }

      const unavailableItems = []
      const validatedCart = []

      for (const cartItem of cart) {
        // Find product in fetched data
        const product = data.products.find(p => p.id === cartItem.dbId)

        if (!product) {
          unavailableItems.push({
            ...cartItem,
            reason: 'Product no longer available'
          })
          continue
        }

        // Find size stock
        const sizeData = product.sizes.find(s => s.size === cartItem.size)
        if (!sizeData) {
          unavailableItems.push({
            ...cartItem,
            reason: `Size ${cartItem.size} no longer available`
          })
          continue
        }

        // Check if quantity exceeds current stock
        if (cartItem.quantity > sizeData.stock) {
          unavailableItems.push({
            ...cartItem,
            availableStock: sizeData.stock,
            reason: `Only ${sizeData.stock} available (you have ${cartItem.quantity})`
          })
          continue
        }

        validatedCart.push(cartItem)
      }

      // Update cart with validated items
      if (unavailableItems.length > 0) {
        setCart(validatedCart)
        if (onUnavailableItems) {
          onUnavailableItems(unavailableItems)
        }
      }

      return unavailableItems.length === 0
    } catch (error) {
      console.error('Cart validation error:', error)
      return true // Don't block on error
    }
  }

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    validateCartOnLoad,
    validateQuantity,
  }
}
