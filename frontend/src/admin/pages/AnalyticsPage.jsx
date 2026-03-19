import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'
import { Card } from '../components/core/Card'

export function AnalyticsPage() {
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
          <p className="text-primary-red font-medium">Error loading analytics</p>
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics</h1>
        <p className="text-gray-600 dark:text-gray-400">Detailed insights and performance metrics</p>
      </div>

      {/* Revenue Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard label="Total Revenue" value={`$${analytics.revenue.total.toFixed(2)}`} icon="💰" />
        <MetricCard label="Month Revenue" value={`$${analytics.revenue.month.toFixed(2)}`} icon="📅" />
        <MetricCard label="Week Revenue" value={`$${analytics.revenue.week.toFixed(2)}`} icon="📊" />
        <MetricCard label="Today Revenue" value={`$${analytics.revenue.day.toFixed(2)}`} icon="⚡" />
      </div>

      {/* Order Status & Top Sizes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated" padding="medium">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Order Status Distribution</h3>
          <div className="space-y-5">
            {analytics.orders.map(stat => {
              const maxCount = Math.max(...analytics.orders.map(s => s.count))
              const percentage = (stat.count / maxCount) * 100
              return (
                <div key={stat.status} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="capitalize font-medium text-gray-700 dark:text-gray-300 text-sm">{stat.status}</span>
                    <span className="font-bold text-primary-blue text-lg">{stat.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div 
                      className="bg-primary-blue h-2.5 rounded-full transition-all duration-500" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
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
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Top Selling Products</h3>
        <div className="space-y-3">
          {analytics.topProducts.map((product, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between py-4 px-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-blue text-white flex items-center justify-center font-bold text-sm">
                  #{idx + 1}
                </div>
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">{product.name}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">{product.color}</p>
                </div>
              </div>
              <span className="font-bold text-primary-blue text-lg">{product.total_quantity} units</span>
            </div>
          ))}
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
