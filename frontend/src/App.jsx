import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { COLLECTION } from './data/collection'
import { useCheckout } from './hooks/useCheckout'
import { useToast } from './hooks/useToast'
import { useCart } from './hooks/useCart'
import { useCustomer } from './customer/CustomerContext'
import { buildInvoiceText } from './utils/invoice'
import { NavBar } from './components/NavBar'
import { HeroProductWindow } from './components/HeroProductWindow'
import { CollectionGrid } from './components/CollectionGrid'
import { Footer } from './components/Footer'
import { Toast } from './components/Toast'
import { CheckoutModal } from './components/CheckoutModal'
import { PaymentModal } from './components/PaymentModal'
import { InvoiceModal } from './components/InvoiceModal'
import { AddToCartModal } from './components/AddToCartModal'
import { Cart } from './components/Cart'
import { LoginModal } from './customer/LoginModal'
import { RegisterModal } from './customer/RegisterModal'

function App() {
  const [products, setProducts] = useState(COLLECTION.products)
  const featuredProduct = products[0]
  const { toast, setToast } = useToast()
  const { cart, addToCart, getTotalItems, getTotalPrice, removeFromCart, updateQuantity, clearCart } = useCart()
  const { customer, isAuthenticated, login } = useCustomer()
  const [showCart, setShowCart] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const [addToCartProduct, setAddToCartProduct] = useState(null)
  const [paymentState, setPaymentState] = useState({
    show: false,
    orderId: null,
    amount: 0,
    currency: 'USD',
    qrCode: null,
    accountName: '',
    accountNumber: '',
    invoiceText: '',
  })
  const [showInvoice, setShowInvoice] = useState(false)

  // Calculate cart count - this will update when cart changes
  const cartCount = getTotalItems()

  // Fetch products with real-time stock
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/products')
        const data = await response.json()
        
        if (data.ok && data.products.length > 0) {
          const updatedProducts = COLLECTION.products.map((p, idx) => {
            const dbProduct = data.products[idx]
            if (!dbProduct) return p
            
            const totalStock = dbProduct.sizes.reduce((sum, s) => sum + s.stock, 0)
            const sizesWithStock = p.sizes.map(size => {
              const sizeData = dbProduct.sizes.find(s => s.size === size)
              return { size, stock: sizeData?.stock || 0 }
            })
            
            return { 
              ...p, 
              stock: totalStock, 
              dbId: dbProduct.id,
              sizesWithStock 
            }
          })
          setProducts(updatedProducts)
        }
      } catch (error) {
        console.error('Failed to fetch products:', error)
      }
    }
    
    fetchProducts()
    const interval = setInterval(fetchProducts, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const checkPaymentStatus = async () => {
      const params = new URLSearchParams(window.location.search)
      const status = params.get('status')
      const tranId = params.get('tran_id')
      
      if (status === '0' && tranId) {
        sessionStorage.removeItem('pendingOrderId')
        setPaymentState({ show: false, orderId: null, amount: 0, currency: 'USD', qrCode: null, invoiceText: '' })
        setToast({ type: 'success', message: 'Payment successful! Invoice sent to Telegram.' })
        window.history.replaceState({}, '', '/')
      } else if (status && status !== '0') {
        setToast({ type: 'error', message: 'Payment failed or cancelled.' })
        window.history.replaceState({}, '', '/')
      }
    }
    
    checkPaymentStatus()
  }, [])

  const {
    activeProduct,
    isReleased,
    mode,
    setMode,
    form,
    setForm,
    closeBtnRef,
    openCheckout,
    closeCheckout,
    canSubmit,
  } = useCheckout({ products })

  const invoiceText = useMemo(
    () =>
      buildInvoiceText({
        collection: COLLECTION,
        product: activeProduct,
        mode,
        form,
      }),
    [activeProduct, form, mode],
  )

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!activeProduct) return
    if (!canSubmit) {
      setToast({ type: 'error', message: 'Please fill name, email, and phone correctly.' })
      return
    }

    const qty = Math.max(1, Number(form.quantity) || 1)
    const isOrder = mode === 'order'
    const allowed = isOrder ? isReleased : !isReleased
    if (!allowed) {
      setToast({
        type: 'error',
        message: isOrder
          ? 'This item is not released yet — use Pre-order.'
          : 'This drop is already released — use Order.',
      })
      return
    }

    try {
      const productId = activeProduct.dbId || (COLLECTION.products.findIndex(p => p.id === activeProduct.id) + 1)

      const response = await fetch('http://localhost:4000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          size: form.size,
          quantity: qty,
          customerName: form.fullName,
          customerEmail: form.email,
          customerPhone: form.phone,
          customerAddress: form.address,
          type: mode
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create order')
      }

      const data = await response.json()

      sessionStorage.setItem('pendingOrderId', data.orderId)

      closeCheckout()
      setPaymentState({
        show: true,
        orderId: data.orderId,
        amount: data.amount,
        currency: COLLECTION.currency,
        qrCode: data.qrImage,
        invoiceText: invoiceText,
      })

    } catch (error) {
      console.error('❌ Error:', error)
      setToast({
        type: 'error',
        message: error.message || 'Could not create order. Please try again.',
      })
    }
  }

  const onConfirmPayment = async () => {
    const orderId = sessionStorage.getItem('pendingOrderId')
    
    if (!orderId) {
      setToast({ type: 'error', message: 'No pending payment found.' })
      return
    }

    try {
      const response = await fetch('http://localhost:4000/api/payment/manual-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      })

      if (!response.ok) {
        throw new Error('Failed to confirm')
      }

      sessionStorage.removeItem('pendingOrderId')
      
      // Show invoice modal instead of closing immediately
      setShowInvoice(true)
      setPaymentState(prev => ({ ...prev, show: false }))
      
      setToast({
        type: 'success',
        message: 'Payment confirmed! Invoice ready.',
      })
    } catch (error) {
      setToast({
        type: 'error',
        message: 'Could not confirm payment. Please contact us.',
      })
    }
  }

  const onCancelPayment = () => {
    sessionStorage.removeItem('pendingInvoice')
    sessionStorage.removeItem('pendingOrderId')
    setPaymentState({ show: false, orderId: null, amount: 0, currency: 'USD', qrCode: null, invoiceText: '' })
  }

  return (
    <>
      <div className="page">
        <NavBar 
          brandName={COLLECTION.brandName} 
          dropName={COLLECTION.dropName}
          cartCount={cartCount}
          onCartClick={() => setShowCart(true)}
        />

        <main>
          <HeroProductWindow
            collection={COLLECTION}
            featuredProduct={featuredProduct}
            onCheckout={openCheckout}
          />
          <CollectionGrid 
            collection={{ ...COLLECTION, products }} 
            onCheckout={openCheckout}
            onAddToCart={(productId) => {
              const product = products.find(p => p.id === productId)
              if (product) {
                setAddToCartProduct(product)
              }
            }}
          />
          {/* <HowItWorks /> */}
        </main>

        <Footer brandName={COLLECTION.brandName} />

        <Toast toast={toast} />

        {paymentState.show && (
          <PaymentModal
            orderId={paymentState.orderId}
            amount={paymentState.amount}
            currency={paymentState.currency}
            qrCode={paymentState.qrCode}
            onConfirmPayment={onConfirmPayment}
            onCancel={onCancelPayment}
          />
        )}

        {showInvoice && (
          <InvoiceModal
            orderId={paymentState.orderId}
            invoiceText={paymentState.invoiceText}
            onClose={() => {
              setShowInvoice(false)
              setPaymentState({ show: false, orderId: null, amount: 0, currency: 'USD', qrCode: null, invoiceText: '' })
            }}
          />
        )}

        {showCart && (
          <Cart
            key={cart.length} // Force re-render when cart length changes
            cart={cart}
            removeFromCart={removeFromCart}
            updateQuantity={updateQuantity}
            getTotalPrice={getTotalPrice}
            onCheckout={async () => {
              // Check if customer is authenticated
              if (!isAuthenticated) {
                setShowCart(false)
                setShowLoginModal(true)
                setToast({ type: 'info', message: 'Please log in to complete your purchase' })
                return
              }

              // Cart validation already happened in Cart component
              // Now create order with all items
              
              try {
                const response = await fetch('http://localhost:4000/api/orders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    items: cart.map(item => ({
                      productId: item.dbId,
                      size: item.size,
                      quantity: item.quantity
                    })),
                    customerName: customer.name,
                    customerEmail: customer.email,
                    customerPhone: customer.phone || '',
                    customerAddress: customer.address || '',
                    type: 'order'
                  })
                })

                const data = await response.json()

                if (!response.ok) {
                  // Handle stock validation errors specifically
                  if (data.error === 'insufficient_stock' && data.details) {
                    const errorMsg = data.details
                      .map(d => `${d.error}`)
                      .join(', ')
                    throw new Error(`Stock error: ${errorMsg}`)
                  }
                  throw new Error(data.error || 'Failed to create order')
                }

                sessionStorage.setItem('pendingOrderId', data.orderId)

                // Clear cart after successful order
                clearCart()
                setShowCart(false)

                setPaymentState({
                  show: true,
                  orderId: data.orderId,
                  amount: data.amount,
                  currency: COLLECTION.currency,
                  qrCode: data.qrImage,
                  invoiceText: invoiceText,
                })

                setToast({
                  type: 'success',
                  message: 'Order created! Proceed to payment.'
                })
              } catch (error) {
                console.error('❌ Error:', error)
                setShowCart(true) // Keep cart open on error
                setToast({
                  type: 'error',
                  message: error.message || 'Could not create order. Please try again.'
                })
              }
            }}
            onClose={() => setShowCart(false)}
          />
        )}

        {addToCartProduct && (
          <AddToCartModal
            product={addToCartProduct}
            onAddToCart={(size, quantity) => {
              let errorOccurred = false
              const success = addToCart(
                addToCartProduct, 
                size, 
                quantity,
                (error) => {
                  errorOccurred = true
                  setToast({ type: 'error', message: error })
                }
              )
              
              if (success && !errorOccurred) {
                setToast({ type: 'success', message: `${addToCartProduct.name} added to cart` })
                setAddToCartProduct(null)
              }
            }}
            onClose={() => setAddToCartProduct(null)}
          />
        )}

        <CheckoutModal
          collection={COLLECTION}
          product={activeProduct}
          mode={mode}
          setMode={setMode}
          isReleased={isReleased}
          form={form}
          setForm={setForm}
          canSubmit={canSubmit}
          closeBtnRef={closeBtnRef}
          invoiceText={invoiceText}
          onClose={closeCheckout}
          onSubmit={onSubmit}
          onCopyInvoice={async () => {
            await navigator.clipboard.writeText(invoiceText)
            setToast({ type: 'success', message: 'Invoice copied. Ready for Telegram.' })
          }}
        />

        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            onSuccess={(token) => {
              login(token)
              setShowLoginModal(false)
              setShowCart(true)
              setToast({ type: 'success', message: 'Logged in successfully!' })
            }}
            onSwitchToRegister={() => {
              setShowLoginModal(false)
              setShowRegisterModal(true)
            }}
          />
        )}

        {showRegisterModal && (
          <RegisterModal
            onClose={() => setShowRegisterModal(false)}
            onSuccess={(token) => {
              login(token)
              setShowRegisterModal(false)
              setShowCart(true)
              setToast({ type: 'success', message: 'Account created successfully!' })
            }}
            onSwitchToLogin={() => {
              setShowRegisterModal(false)
              setShowLoginModal(true)
            }}
          />
        )}
      </div>
    </>
  )
}

export default App
