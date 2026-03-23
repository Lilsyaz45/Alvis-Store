import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { LoginPage } from './admin/pages/LoginPage'
import { DashboardPage } from './admin/pages/DashboardPage'
import { OrdersPage } from './admin/pages/OrdersPage'
import { StockPage } from './admin/pages/StockPage'
import { AnalyticsPage } from './admin/pages/AnalyticsPage'
import { ProductsPage } from './admin/pages/ProductsPage'
import { CustomersPage } from './admin/pages/CustomersPage'
import { AuditLogsPage } from './admin/pages/AuditLogsPage'
import { AdminLayout } from './admin/components/AdminLayout'
import { ProtectedRoute } from './admin/components/ProtectedRoute'
import { ThemeProvider } from './admin/context/ThemeContext'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import { OrderProvider } from './contexts/OrderContext'
import { ProfilePage } from './pages/profile/ProfilePage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { OrderHistoryPage } from './pages/profile/OrderHistoryPage'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <OrderProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<App />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/profile/orders" element={<OrderHistoryPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
                <Route path="/admin/login" element={<LoginPage />} />
                <Route path="/admin/dashboard" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <DashboardPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
                <Route path="/admin/orders" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <OrdersPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
                <Route path="/admin/stock" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <StockPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
                <Route path="/admin/analytics" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <AnalyticsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
                <Route path="/admin/products" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <ProductsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
                <Route path="/admin/customers" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <CustomersPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
                <Route path="/admin/audit" element={
                  <ProtectedRoute>
                    <AdminLayout>
                      <AuditLogsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                } />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </OrderProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
