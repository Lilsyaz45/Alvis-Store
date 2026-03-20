import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { COLLECTION } from './data/collection'
import { useCheckout } from './hooks/useCheckout'
import { useToast } from './hooks/useToast'
import { buildInvoiceText } from './utils/invoice'
import { useAuth } from './contexts/AuthContext'
import { useCart } from './contexts/CartContext'
import { NavBar } from './components/NavBar'
import { HeroProductWindow } from './components/HeroProductWindow'
import { CollectionGrid } from './components/CollectionGrid'
import { Footer } from './components/Footer'
import { Toast } from './components/Toast'
import { CheckoutModal } from './components/CheckoutModal'
import { PaymentModal } from './components/PaymentModal'
import { InvoiceModal } from './components/InvoiceModal'
import { LoginModal } from './components/auth/LoginModal'
import { RegisterModal } from './components/auth/RegisterModal'
import { AddToCartModal } from './components/AddToCartModal'
import { Cart } from './components/Cart'
import { CartCheckoutModal } from './components/CartCheckoutModal'

function App() {
  const [products, setProducts] = useState(COLLECTION.products)
  const featuredProduct = products[0]
  const { toast, setToast } = useToast()
  const { customer, login, logout } = useAuth()
  const { cart, getTotalItems, clearCart } = useCart()
  
  const [authModal, setAuthModal] = useState({
    show: false,
    mode: 'login', // 'login' or 'register'
  })
  
  const [cartModal, setCartModal] = useState({
    show: false,
    mode: 'view', // 'view' or 'checkout'
  })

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

  const handleLoginClick = () => {
    setAuthModal({ show: true, mode: 'login' })
  }

  const handleRegisterClick = () => {
    setAuthModal({ show: true, mode: 'register' })
  }

  const handleAuthSuccess = (token) => {
    login(token)
    setAuthModal({ show: false, mode: 'login' })
    setToast({ type: 'success', message: 'Welcome! You are now logged in.' })
  }

  const handleLogout = () => {
    logout()
    setToast({ type: 'success', message: 'You have been logged out.' })
  }

  const handleSwitchToLogin = () => {
    setAuthModal({ show: true, mode: 'login' })
  }

  const handleSwitchToRegister = () => {
    setAuthModal({ show: true, mode: 'register' })
  }

  const handleAddToCart = (productId) => {
    const product = products.find(p => p.id === productId)
    if (product) {
      setAddToCartProduct(product)
    }
  }

  const handleCartClick = () => {
    setCartModal({ show: true, mode: 'view' })
  }

  const handleProceedToCheckout = () => {
    if (!customer) {
      setCartModal({ show: false, mode: 'view' })
      setAuthModal({ show: true, mode: 'login' })
      setToast({ type: 'info', message: 'Please log in to checkout' })
      return
    }
    setCartModal({ show: true, mode: 'checkout' })
  }

  const handleConfirmOrder = async (orderData) => {
    try {
      const response = await fetch('http://localhost:4000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: orderData.items.map(item => ({
            productId: item.dbId || (COLLECTION.products.findIndex(p => p.id === item.id) + 1),
            size: item.size,
            quantity: item.quantity,
          })),
          customerName: orderData.customerName,
          customerEmail: orderData.customerEmail,
          customerPhone: orderData.customerPhone,
          customerAddress: orderData.customerAddress,
          type: 'order',
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create order')
      }

      const data = await response.json()

      sessionStorage.setItem('pendingOrderId', data.orderId)

      setCartModal({ show: false, mode: 'view' })
      clearCart()
      
      setPaymentState({
        show: true,
        orderId: data.orderId,
        amount: data.amount,
        currency: COLLECTION.currency,
        qrCode: data.qrImage,
        invoiceText: '',
      })

      setToast({ type: 'success', message: 'Order created! Proceed to payment.' })
    } catch (error) {
      console.error('❌ Order Error:', error)
      setToast({
        type: 'error',
        message: error.message || 'Could not create order. Please try again.',
      })
    }
  }

  return (
    <>
      <div className="page">
        <NavBar 
          brandName={COLLECTION.brandName} 
          dropName={COLLECTION.dropName}
          cartCount={getTotalItems()}
          customer={customer}
          onLoginClick={handleLoginClick}
          onLogoutClick={handleLogout}
          onCartClick={handleCartClick}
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
            onAddToCart={handleAddToCart}
          />
          {/* <HowItWorks /> */}
        </main>

        <Footer brandName={COLLECTION.brandName} />

        <Toast toast={toast} />

        {authModal.show && authModal.mode === 'login' && (
          <LoginModal
            onClose={() => setAuthModal({ show: false, mode: 'login' })}
            onSuccess={handleAuthSuccess}
            onSwitchToRegister={handleSwitchToRegister}
          />
        )}

        {authModal.show && authModal.mode === 'register' && (
          <RegisterModal
            onClose={() => setAuthModal({ show: false, mode: 'register' })}
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={handleSwitchToLogin}
          />
        )}

        {addToCartProduct && (
          <AddToCartModal
            product={addToCartProduct}
            onClose={() => setAddToCartProduct(null)}
          />
        )}

        {cartModal.show && cartModal.mode === 'view' && (
          <Cart
            onClose={() => setCartModal({ show: false, mode: 'view' })}
            onCheckout={handleProceedToCheckout}
          />
        )}

        {cartModal.show && cartModal.mode === 'checkout' && (
          <CartCheckoutModal
            onClose={() => setCartModal({ show: false, mode: 'checkout' })}
            onConfirm={handleConfirmOrder}
          />
        )}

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
      </div>
    </>
  )
}

export default App
