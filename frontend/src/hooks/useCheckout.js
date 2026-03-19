import { useEffect, useMemo, useRef, useState } from 'react'

export function useCheckout({ products }) {
  const [activeProductId, setActiveProductId] = useState(null)
  const [mode, setMode] = useState('preorder') // 'preorder' | 'order'
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    size: 'M',
    quantity: 1,
  })

  const closeBtnRef = useRef(null)

  const activeProduct = useMemo(() => {
    if (!activeProductId) return null
    return products.find((p) => p.id === activeProductId) ?? null
  }, [products, activeProductId])

  const isReleased = useMemo(() => {
    if (!activeProduct) return false
    return Date.now() >= new Date(activeProduct.releaseAtISO).getTime()
  }, [activeProduct])

  useEffect(() => {
    if (!activeProduct) return
    setMode(isReleased ? 'order' : 'preorder')
    setForm((prev) => ({
      ...prev,
      size: activeProduct.sizes.includes(prev.size) ? prev.size : activeProduct.sizes[0],
      quantity: Math.max(1, Number(prev.quantity) || 1),
    }))
  }, [activeProduct, isReleased])

  useEffect(() => {
    if (!activeProduct) return
    closeBtnRef.current?.focus()
  }, [activeProduct])

  const openCheckout = (productId) => setActiveProductId(productId)
  const closeCheckout = () => setActiveProductId(null)

  const canSubmit = useMemo(() => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(form.email).trim())
    const phoneOk = String(form.phone).trim().length >= 7
    const nameOk = String(form.fullName).trim().length >= 2
    const qtyOk = Number(form.quantity) >= 1
    return emailOk && phoneOk && nameOk && qtyOk && !!activeProduct
  }, [activeProduct, form.email, form.fullName, form.phone, form.quantity])

  return {
    activeProductId,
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
  }
}

