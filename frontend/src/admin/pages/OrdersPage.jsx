import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'

export function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({ status: '', search: '', page: 1 })

  useEffect(() => {
    fetchOrders()
  }, [filters])

  async function fetchOrders() {
    try {
      const data = await adminApi.orders.list(filters)
      setOrders(data.orders)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(orderId, status) {
    try {
      await adminApi.orders.updateStatus(orderId, status)
      fetchOrders()
    } catch (err) {
      setError(err.message)
    }
  }

  async function exportCSV() {
    try {
      const response = await adminApi.orders.export(filters)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'orders.csv'
      a.click()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Orders</h1>
        <button onClick={exportCSV} className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800">
          Export CSV
        </button>
      </div>

      {error && <div className="p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Search..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="px-4 py-2 border border-gray-300 rounded"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="px-4 py-2 border border-gray-300 rounded"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="text-left py-2 px-4">Order ID</th>
                <th className="text-left py-2 px-4">Customer</th>
                <th className="text-left py-2 px-4">Product</th>
                <th className="text-left py-2 px-4">Amount</th>
                <th className="text-left py-2 px-4">Status</th>
                <th className="text-left py-2 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.order_id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4 font-mono text-xs">{order.order_id}</td>
                  <td className="py-2 px-4">{order.customer_name}</td>
                  <td className="py-2 px-4">{order.product_name} ({order.size})</td>
                  <td className="py-2 px-4">${order.total_amount.toFixed(2)}</td>
                  <td className="py-2 px-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.order_id, e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-2 px-4">
                    <button className="text-blue-600 hover:underline text-xs">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
