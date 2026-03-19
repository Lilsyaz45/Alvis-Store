import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'
import { Card } from '../components/core/Card'

export function DashboardPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  async function fetchAnalytics() {
    try {
      const data = await adminApi.analytics.get()
      setAnalytics(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue"></div>
      </div>
    )
  }
  
  if (error) {
    return (
      <Card variant="elevated" className="p-6">
        <div className="text-center">
          <p className="text-primary-red font-medium">Error loading dashboard</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">{error}</p>
        </div>
      </Card>
    )
  }
  
  if (!analytics) return <div>No data</div>

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Revenue Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          label="Total Revenue" 
          value={`$${analytics.revenue.total.toFixed(2)}`}
          icon="💰"
        />
        <MetricCard 
          label="Month Revenue" 
          value={`$${analytics.revenue.month.toFixed(2)}`}
          icon="📅"
        />
        <MetricCard 
          label="Week Revenue" 
          value={`$${analytics.revenue.week.toFixed(2)}`}
          icon="📊"
        />
        <MetricCard 
          label="Today Revenue" 
          value={`$${analytics.revenue.day.toFixed(2)}`}
          icon="⚡"
        />
      </div>

      {/* Order Status & Top Sizes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated" padding="medium">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Order Status</h3>
          <div className="space-y-4">
            {analytics.orders.map(stat => (
              <div key={stat.status} className="flex items-center justify-between py-3 px-4 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <span className="capitalize text-gray-700 dark:text-gray-300 font-medium text-sm">{stat.status}</span>
                <span className="font-bold text-primary-blue text-lg">{stat.count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card variant="elevated" padding="medium">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Top Sizes</h3>
          <div className="space-y-4">
            {analytics.topSizes.map(size => (
              <div key={size.size} className="flex items-center justify-between py-3 px-4 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">Size {size.size}</span>
                <span className="font-bold text-primary-green text-lg">{size.total_quantity} units</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Products */}
      <Card variant="elevated" padding="medium">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Top Products</h3>
        <div className="space-y-3">
          {analytics.topProducts.map(product => (
            <div key={product.name} className="flex items-center justify-between py-3 px-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer">
              <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{product.name} ({product.color})</span>
              <span className="font-bold text-primary-blue text-lg">{product.total_quantity} units</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Orders */}
      <Card variant="elevated" padding="medium">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Recent Orders</h3>
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-4 font-semibold text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wider">Order ID</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wider">Customer</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wider">Amount</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {analytics.recentOrders.map(order => (
                <tr key={order.order_id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="py-4 px-4 text-gray-900 dark:text-white font-mono text-xs">{order.order_id}</td>
                  <td className="py-4 px-4 text-gray-700 dark:text-gray-300">{order.customer_name}</td>
                  <td className="py-4 px-4 text-gray-900 dark:text-white font-semibold">${order.total_amount.toFixed(2)}</td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      order.payment_status === 'completed' 
                        ? 'bg-primary-green-light text-primary-green-dark' 
                        : 'bg-primary-amber-light text-primary-amber-dark'
                    }`}>
                      {order.payment_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function MetricCard({ label, value, icon }) {
  return (
    <Card variant="elevated" padding="medium" className="hover:shadow-elevation-3 transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-600 dark:text-gray-400 text-xs font-medium uppercase tracking-wide mb-3">{label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className="text-4xl ml-4">{icon}</div>
      </div>
    </Card>
  )
}
