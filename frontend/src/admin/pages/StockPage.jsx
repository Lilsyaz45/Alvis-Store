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
      const data = await adminApi.stock.list()
      setProducts(data.products)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function saveStock(productId, size) {
    try {
      const key = `${productId}-${size}`
      const quantity = parseInt(editValues[key])
      await adminApi.stock.bulk([{ productId, size, quantity, action: 'set' }])
      setEditingId(null)
      fetchStock()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Stock Management</h1>

      {error && <div className="p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="text-left py-2 px-4">Product</th>
              <th className="text-left py-2 px-4">Size S</th>
              <th className="text-left py-2 px-4">Size M</th>
              <th className="text-left py-2 px-4">Size L</th>
              <th className="text-left py-2 px-4">Size XL</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4 font-medium">{product.name} ({product.color})</td>
                {['S', 'M', 'L', 'XL'].map(size => {
                  const sizeData = product.sizes.find(s => s.size === size)
                  const key = `${product.id}-${size}`
                  const isEditing = editingId === key

                  return (
                    <td key={size} className="py-2 px-4">
                      {isEditing ? (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={editValues[key] || sizeData?.stock || 0}
                            onChange={(e) => setEditValues({ ...editValues, [key]: e.target.value })}
                            className="w-16 px-2 py-1 border border-gray-300 rounded"
                          />
                          <button
                            onClick={() => saveStock(product.id, size)}
                            className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(key)
                            setEditValues({ ...editValues, [key]: sizeData?.stock || 0 })
                          }}
                          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                        >
                          {sizeData?.stock || 0}
                        </button>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
