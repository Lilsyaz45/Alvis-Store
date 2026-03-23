import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'
import toast from 'react-hot-toast'

const cardStyle = {
  background: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
  overflow: 'hidden',
}

const modalOverlayStyle = {
  position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
  background: 'rgba(15,17,23,0.7)', backdropFilter: 'blur(4px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 1000, padding: '20px',
}

const SIZES = ['S', 'M', 'L', 'XL']

function ProductModal({ product, onClose, onSave }) {
  const [formData, setFormData] = useState(product || {
    name: '', color: '', price: '', description: '', image: '',
    sizes: SIZES.map(s => ({ size: s, stock: 0 }))
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (product?.id) {
        await adminApi.products.update(product.id, formData)
        toast.success('Product updated successfully')
      } else {
        await adminApi.products.create(formData)
        toast.success('Product created successfully')
      }
      onSave()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...cardStyle, width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Product Name</label>
              <input required value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', fontFamily: 'inherit' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Color</label>
              <input required value={formData.color || ''} onChange={e => setFormData({ ...formData, color: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', fontFamily: 'inherit' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Price ($)</label>
              <input 
                required 
                type="number" 
                step="0.01" 
                min="0"
                value={formData.price || ''} 
                onChange={e => setFormData({ ...formData, price: e.target.value ? parseFloat(e.target.value) : '' })} 
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', fontFamily: 'inherit' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Image URL</label>
              <input required value={formData.image || ''} onChange={e => setFormData({ ...formData, image: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', fontFamily: 'inherit' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Description</label>
            <textarea rows="3" value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', fontFamily: 'inherit', resize: 'vertical' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>Inventory (Sizes)</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              {formData.sizes.map((s, idx) => (
                <div key={s.size} style={{ background: '#f9fafb', padding: '12px', borderRadius: '10px', border: '1px solid #f3f4f6', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', marginBottom: '8px' }}>{s.size}</div>
                  <input type="number" min="0" value={s.stock} onChange={e => {
                    const newSizes = [...formData.sizes]
                    newSizes[idx].stock = parseInt(e.target.value) || 0
                    setFormData({ ...formData, sizes: newSizes })
                  }} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #e5e7eb', textAlign: 'center', fontSize: '13px' }} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ paddingTop: '12px', display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#f3f4f6', border: 'none', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
            <button disabled={saving} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: '#fff', fontWeight: '600', cursor: 'pointer', transition: 'opacity 0.2s' }}>
              {saving ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => { fetchProducts() }, [])

  async function fetchProducts() {
    try {
      setLoading(true)
      const data = await adminApi.products.list()
      setProducts(data.products || [])
    } catch (err) {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? This will also remove all stock records.')) return
    try {
      await adminApi.products.delete(id)
      toast.success('Product deleted')
      fetchProducts()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Product Catalog</h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: '4px 0 0' }}>Manage store items, pricing, and details</p>
        </div>
        <button onClick={() => { setEditingProduct(null); setModalOpen(true) }} style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 18px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: '12px', border: 'none', color: '#fff', fontSize: '14px', fontWeight: '600',
          cursor: 'pointer', boxShadow: '0 4px 12px rgba(99,102,241,0.25)',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Product
        </button>
      </div>

      {loading ? (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Product', 'Color', 'Price', 'Stocks', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map(i => (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#f3f4f6' }} />
                      <div style={{ flex: 1 }}>
                        <div className="skeleton" style={{ width: '120px', height: '14px', background: '#f3f4f6', borderRadius: '4px', marginBottom: '6px' }} />
                        <div className="skeleton" style={{ width: '180px', height: '10px', background: '#f3f4f6', borderRadius: '4px' }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '60px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '50px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '100px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '80px', height: '28px', background: '#f3f4f6', borderRadius: '8px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <style>{`
            .skeleton {
              position: relative; overflow: hidden;
            }
            .skeleton::after {
              content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
              background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
              animation: shimmer 1.5s infinite;
            }
            @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
          `}</style>
        </div>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Product', 'Color', 'Price', 'Stocks', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(p => {
                const totalStock = p.sizes?.reduce((s, sz) => s + (sz.stock || 0), 0)
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f9fafb', transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={p.image} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', background: '#f3f4f6' }} />
                        <div>
                          <div style={{ fontWeight: '600', color: '#111827' }}>{p.name}</div>
                          <div style={{ fontSize: '11px', color: '#9ca3af', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px', color: '#374151' }}>{p.color}</td>
                    <td style={{ padding: '16px', fontWeight: '700', color: '#111827' }}>${p.price?.toFixed(2)}</td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {p.sizes?.map(s => (
                          <span key={s.size} style={{ fontSize: '10px', color: s.stock < 5 ? '#f59e0b' : '#6b7280', fontWeight: '600', background: '#f3f4f6', padding: '2px 6px', borderRadius: '4px' }}>
                            {s.size}:{s.stock}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => { setEditingProduct(p); setModalOpen(true) }} style={{ padding: '6px 10px', background: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#6366f1', fontWeight: '600', fontSize: '12px' }}>Edit</button>
                        <button onClick={() => handleDelete(p.id)} style={{ padding: '6px 10px', background: 'rgba(239,68,68,0.05)', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#ef4444', fontWeight: '600', fontSize: '12px' }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {products.length === 0 && (
            <div style={{ padding: '80px', textAlign: 'center' }}>
              <div style={{ marginBottom: '20px', color: '#e5e7eb', display: 'flex', justifyContent: 'center' }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', margin: '0 0 8px' }}>Your catalog is empty</h3>
              <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>Start by adding your first product to the store.</p>
              <button onClick={() => { setEditingProduct(null); setModalOpen(true) }} style={{
                marginTop: '20px', padding: '10px 20px', background: '#f3f4f6', border: 'none', borderRadius: '10px',
                color: '#6366f1', fontWeight: '600', fontSize: '14px', cursor: 'pointer'
              }}>Add Product</button>
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <ProductModal 
          product={editingProduct} 
          onClose={() => setModalOpen(false)} 
          onSave={() => { setModalOpen(false); fetchProducts() }}
        />
      )}
    </div>
  )
}
