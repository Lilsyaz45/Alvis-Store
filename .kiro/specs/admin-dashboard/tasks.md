# Implementation Tasks - Admin Dashboard

## Phase 1: Backend Security & Authentication

- [x] 1. Database Schema Setup
  - [x] 1.1 Create admins table
  - [x] 1.2 Create stock_history table
  - [x] 1.3 Create admin_audit_log table
  - [x] 1.4 Add CHECK constraint to product_sizes for non-negative stock
  - [x] 1.5 Create database migration script

- [ ] 2. Install Dependencies
  - [x] 2.1 Install jsonwebtoken for JWT handling
  - [x] 2.2 Install bcrypt for password hashing
  - [x] 2.3 Install express-rate-limit for rate limiting
  - [x] 2.4 Install joi for input validation

- [ ] 3. Authentication Service
  - [x] 3.1 Create Admin model (server/src/models/Admin.js)
  - [x] 3.2 Create auth service (server/src/services/auth.js) with JWT generation
  - [x] 3.3 Create password hashing utilities
  - [x] 3.4 Create seed script for initial admin user

- [ ] 4. Authentication Middleware
  - [x] 4.1 Create JWT verification middleware (server/src/middleware/auth.js)
  - [x] 4.2 Create rate limiting middleware for login
  - [x] 4.3 Create input validation middleware
  - [x] 4.4 Update CORS configuration to restrict origins

- [ ] 5. Auth API Endpoints
  - [x] 5.1 Create POST /api/auth/login endpoint
  - [x] 5.2 Create POST /api/auth/logout endpoint
  - [x] 5.3 Create GET /api/auth/verify endpoint
  - [x] 5.4 Add rate limiting to login endpoint

## Phase 2: Admin API Endpoints

- [ ] 6. Order Management Endpoints
  - [x] 6.1 Create GET /api/admin/orders with filtering and pagination
  - [x] 6.2 Create PATCH /api/admin/orders/:orderId/status for status updates
  - [x] 6.3 Create GET /api/admin/orders/export for CSV export
  - [x] 6.4 Add audit logging for order status changes
  - [x] 6.5 Implement order cancellation with stock restoration

- [ ] 7. Stock Management Endpoints
  - [x] 7.1 Create GET /api/admin/stock endpoint
  - [x] 7.2 Update PATCH /api/products/:id/stock to require authentication
  - [x] 7.3 Create POST /api/admin/stock/bulk for bulk updates
  - [x] 7.4 Create GET /api/admin/stock/history endpoint
  - [x] 7.5 Add stock history logging to all stock changes

- [ ] 8. Analytics Endpoints
  - [x] 8.1 Create GET /api/admin/analytics endpoint
  - [x] 8.2 Implement revenue calculations (total, month, week, day)
  - [x] 8.3 Implement order statistics by status
  - [x] 8.4 Implement top products calculation
  - [x] 8.5 Implement top sizes calculation
  - [x] 8.6 Implement recent orders query

- [ ] 9. Transaction-Based Stock Updates
  - [x] 9.1 Refactor Product.updateStock to use transactions
  - [x] 9.2 Add row-level locking for stock reads
  - [x] 9.3 Add rollback on insufficient stock
  - [x] 9.4 Test concurrent order processing

- [ ] 10. Security Hardening
  - [x] 10.1 Remove manual payment confirmation endpoint or add auth
  - [x] 10.2 Add input validation to all admin endpoints
  - [x] 10.3 Implement audit logging for all admin actions
  - [x] 10.4 Add IP address logging for security events

## Phase 3: Frontend Admin Dashboard

- [ ] 11. Admin Project Structure
  - [x] 11.1 Create admin folder structure (pages, components, hooks, utils)
  - [x] 11.2 Create admin routes in React Router
  - [x] 11.3 Create API utility for authenticated requests
  - [x] 11.4 Create auth utility for token management

- [ ] 12. Authentication UI
  - [x] 12.1 Create LoginPage component
  - [x] 12.2 Create useAuth hook for authentication state
  - [x] 12.3 Create ProtectedRoute component
  - [x] 12.4 Implement login form with validation
  - [x] 12.5 Implement logout functionality
  - [x] 12.6 Add token storage in localStorage

- [ ] 13. Admin Layout
  - [x] 13.1 Create AdminLayout component with navigation
  - [x] 13.2 Create AdminNav component with menu items
  - [x] 13.3 Add responsive design for mobile
  - [x] 13.4 Add user info display in header
  - [x] 13.5 Style admin dashboard with consistent theme

- [ ] 14. Orders Management Page
  - [x] 14.1 Create OrdersPage component
  - [x] 14.2 Create OrdersTable component
  - [x] 14.3 Create OrderFilters component (status, date, search)
  - [x] 14.4 Create useOrders hook for data fetching
  - [x] 14.5 Implement order status update (confirm/cancel)
  - [x] 14.6 Implement CSV export functionality
  - [x] 14.7 Add pagination controls

- [ ] 15. Stock Management Page
  - [x] 15.1 Create StockPage component
  - [x] 15.2 Create StockTable component
  - [x] 15.3 Create StockEditor component for inline editing
  - [x] 15.4 Create useStock hook for data fetching
  - [x] 15.5 Implement single stock update
  - [x] 15.6 Implement bulk stock update
  - [x] 15.7 Add low stock indicators
  - [x] 15.8 Create stock history view

- [ ] 16. Analytics Dashboard
  - [x] 16.1 Create AnalyticsPage component
  - [x] 16.2 Create AnalyticsCard component for metrics
  - [x] 16.3 Create useAnalytics hook for data fetching
  - [x] 16.4 Display revenue metrics (total, month, week, day)
  - [x] 16.5 Display order statistics with status breakdown
  - [x] 16.6 Display top products list
  - [x] 16.7 Display top sizes chart
  - [x] 16.8 Display recent orders table

## Phase 4: Testing & Security

- [x] 17. Backend Testing
  - [x] 17.1 Test authentication flow (login, verify, logout)
  - [x] 17.2 Test rate limiting on login endpoint
  - [x] 17.3 Test JWT token expiration
  - [x] 17.4 Test protected endpoints without token (should return 401)
  - [x] 17.5 Test transaction-based stock updates with concurrent requests
  - [x] 17.6 Test order cancellation with stock restoration
  - [x] 17.7 Test CSV export with various filters

- [x] 18. Frontend Testing
  - [x] 18.1 Test login flow (success and failure cases)
  - [x] 18.2 Test protected route redirection
  - [x] 18.3 Test token expiration handling
  - [x] 18.4 Test order filtering and search
  - [x] 18.5 Test stock updates (single and bulk)
  - [x] 18.6 Test analytics data display

- [x] 19. Security Audit
  - [x] 19.1 Verify all admin endpoints require authentication
  - [x] 19.2 Verify input validation on all endpoints
  - [x] 19.3 Verify CORS restrictions are in place
  - [x] 19.4 Verify rate limiting is working
  - [x] 19.5 Verify passwords are hashed (never plaintext)
  - [x] 19.6 Verify JWT tokens are signed correctly
  - [x] 19.7 Verify audit logs are created for admin actions

- [x] 20. Documentation & Deployment
  - [x] 20.1 Document admin credentials setup
  - [x] 20.2 Document environment variables
  - [x] 20.3 Create admin user guide
  - [x] 20.4 Update .env.example with new variables
  - [x] 20.5 Add .env to .gitignore if not already
  - [x] 20.6 Create deployment checklist
