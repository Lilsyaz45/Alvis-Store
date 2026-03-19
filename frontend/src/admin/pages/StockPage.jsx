import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'

export function StockPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState({})

  useEffect(() => {
    fetchStock()
  }, [])

  async function fetchStock() {
    try {
      setLoading(true)
      const data = await adminApi.stock.list()
      setProducts(data.products || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdateStock(productId, size, quantity) {
    try {
      await adminApi.stock.bulk([{ product_id: productId, size, quantity }])
      fetchStock()
      setEditingId(null)
    } catch (err) {
      alert('Error updating stock: ' + err.message)
    }
  }

  const getStockColor = (quantity) => {
    if (quantity === 0) return 'text-red-600'
    if (quantity < 5) return 'text-orange-600'
    return 'text-green-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900">Stock Management</h1>
        <p className="text-gray-600 mt-2">Monitor and update inventory levels</p>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading stock...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800 font-medium">Error loading stock</p>
          <p className="text-red-600 text-sm mt-2">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <p className="text-gray-600 text-lg">No products found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{product.color}</p>
              </div>

              <div className="space-y-3">
                {['S', 'M', 'L', 'XL'].map(size => {
                  const stock = product.sizes?.find(s => s.size === size)?.stock || 0
                  const isEditing = editingId === `${product.id}-${size}`

                  return (
                    <div key={size} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-700">Size {size}</span>
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={editValues[`${product.id}-${size}`] || stock}
                            onChange={(e) => setEditValues({
                              ...editValues,
                              [`${product.id}-${size}`]: parseInt(e.target.value) || 0
                            })}
                            className="w-16 px-2 py-1 border border-gray-300 rounded bg-white text-gray-900 text-sm"
                          />
                          <button
                            onClick={() => handleUpdateStock(product.id, size, editValues[`${product.id}-${size}`] || 0)}
                            className="px-2 py-1 bg-gray-900 text-white rounded text-xs font-medium hover:opacity-90"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-2 py-1 bg-gray-300 text-gray-900 rounded text-xs font-medium hover:opacity-90"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(`${product.id}-${size}`)
                            setEditValues({ [`${product.id}-${size}`]: stock })
                          }}
                          className={`font-bold text-sm cursor-pointer hover:opacity-70 transition-opacity ${getStockColor(stock)}`}
                        >
                          {stock} units
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Total: <span className="font-bold text-gray-900">
                    {(product.sizes || []).reduce((sum, s) => sum + (s.stock || 0), 0)} units
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
