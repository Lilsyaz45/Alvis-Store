# Design Document - Admin Dashboard

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Admin Frontend (React)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Login Page   │  │ Orders Page  │  │ Stock Page   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────────────────────────┐    │
│  │Analytics Page│  │ Protected Route Wrapper          │    │
│  └──────────────┘  └──────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP + JWT Token
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend API (Express.js)                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Authentication Middleware (JWT Validation)           │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Routes  │  │ Admin Routes │  │ Public Routes│      │
│  │ /api/auth/*  │  │ /api/admin/* │  │ /api/*       │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Services: Auth, Orders, Products, Analytics          │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database (SQLite)                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ products │  │  orders  │  │prod_sizes│  │  admins  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────────┐  ┌──────────────────┐                    │
│  │ stock_history│  │ admin_audit_log  │                    │
│  └──────────────┘  └──────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema

### New Tables

#### admins
```sql
CREATE TABLE admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME
);
```

#### stock_history
```sql
CREATE TABLE stock_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  size TEXT NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  change_amount INTEGER NOT NULL,
  reason TEXT NOT NULL, -- 'admin_update', 'order_placed', 'order_cancelled'
  admin_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (admin_id) REFERENCES admins(id)
);
```

#### admin_audit_log
```sql
CREATE TABLE admin_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER NOT NULL,
  action TEXT NOT NULL, -- 'login', 'logout', 'update_stock', 'confirm_order', 'cancel_order'
  resource_type TEXT, -- 'order', 'product', 'stock'
  resource_id TEXT,
  details TEXT, -- JSON string with additional info
  ip_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id)
);
```

### Schema Modifications

#### product_sizes (add constraint)
```sql
-- Add CHECK constraint to prevent negative stock
ALTER TABLE product_sizes ADD CONSTRAINT check_stock_positive CHECK (stock >= 0);
```

## API Endpoints

### Authentication Endpoints

#### POST /api/auth/login
**Purpose**: Authenticate admin and return JWT token

**Request**:
```json
{
  "username": "admin",
  "password": "securepassword"
}
```

**Response** (200):
```json
{
  "ok": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 28800
}
```

**Response** (401):
```json
{
  "ok": false,
  "error": "Invalid credentials"
}
```

**Rate Limit**: 5 attempts per IP per 15 minutes

---

#### POST /api/auth/logout
**Purpose**: Invalidate session (client-side token removal)

**Headers**: `Authorization: Bearer <token>`

**Response** (200):
```json
{
  "ok": true
}
```

---

#### GET /api/auth/verify
**Purpose**: Verify if current token is valid

**Headers**: `Authorization: Bearer <token>`

**Response** (200):
```json
{
  "ok": true,
  "admin": {
    "id": 1,
    "username": "admin"
  }
}
```

---

### Admin Order Endpoints

#### GET /api/admin/orders
**Purpose**: Get all orders with filtering

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `status` (optional): pending|paid|confirmed|cancelled
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `productId` (optional): integer
- `search` (optional): search term for order ID or customer name
- `page` (optional): page number (default: 1)
- `limit` (optional): items per page (default: 50)

**Response** (200):
```json
{
  "ok": true,
  "orders": [
    {
      "id": 1,
      "order_id": "ALVIS-1234567890",
      "product_id": 1,
      "product_name": "Human Artistic Tee",
      "product_color": "Off-White",
      "size": "M",
      "quantity": 2,
      "total_amount": 39.98,
      "customer_name": "John Doe",
      "customer_email": "john@example.com",
      "customer_phone": "012345678",
      "customer_address": "Phnom Penh",
      "status": "pending",
      "payment_status": "pending",
      "type": "order",
      "created_at": "2026-03-17T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "totalPages": 3
  }
}
```

---

#### PATCH /api/admin/orders/:orderId/status
**Purpose**: Update order status (confirm or cancel)

**Headers**: `Authorization: Bearer <token>`

**Request**:
```json
{
  "status": "confirmed",
  "notes": "Payment verified manually"
}
```

**Response** (200):
```json
{
  "ok": true,
  "order": {
    "order_id": "ALVIS-1234567890",
    "status": "confirmed",
    "payment_status": "paid"
  }
}
```

---

#### GET /api/admin/orders/export
**Purpose**: Export orders to CSV

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**: Same as GET /api/admin/orders

**Response** (200):
```
Content-Type: text/csv
Content-Disposition: attachment; filename="orders-2026-03-17.csv"

Order ID,Date,Customer Name,Email,Phone,Product,Size,Quantity,Total,Status
ALVIS-1234567890,2026-03-17,John Doe,john@example.com,012345678,Human Artistic Tee - Off-White,M,2,39.98,confirmed
```

---

### Admin Stock Endpoints

#### GET /api/admin/stock
**Purpose**: Get all products with stock levels

**Headers**: `Authorization: Bearer <token>`

**Response** (200):
```json
{
  "ok": true,
  "products": [
    {
      "id": 1,
      "name": "Human Artistic Tee",
      "color": "Off-White",
      "price": 0.1,
      "image": "shirt-sample.png",
      "sizes": [
        { "size": "S", "stock": 5, "lowStock": false },
        { "size": "M", "stock": 2, "lowStock": true },
        { "size": "L", "stock": 10, "lowStock": false },
        { "size": "XL", "stock": 5, "lowStock": false }
      ],
      "totalStock": 22
    }
  ]
}
```

---

#### PATCH /api/admin/stock/:productId
**Purpose**: Update stock for a product/size

**Headers**: `Authorization: Bearer <token>`

**Request**:
```json
{
  "size": "M",
  "quantity": 10,
  "action": "set",
  "reason": "Restock from supplier"
}
```

**Response** (200):
```json
{
  "ok": true,
  "product": {
    "id": 1,
    "sizes": [
      { "size": "M", "stock": 10 }
    ]
  }
}
```

---

#### POST /api/admin/stock/bulk
**Purpose**: Update multiple stock levels at once

**Headers**: `Authorization: Bearer <token>`

**Request**:
```json
{
  "updates": [
    { "productId": 1, "size": "S", "quantity": 10, "action": "add" },
    { "productId": 1, "size": "M", "quantity": 15, "action": "set" },
    { "productId": 2, "size": "L", "quantity": 5, "action": "add" }
  ],
  "reason": "Monthly restock"
}
```

**Response** (200):
```json
{
  "ok": true,
  "updated": 3,
  "failed": 0
}
```

---

#### GET /api/admin/stock/history
**Purpose**: Get stock change history

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `productId` (optional): filter by product
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `page` (optional): page number
- `limit` (optional): items per page

**Response** (200):
```json
{
  "ok": true,
  "history": [
    {
      "id": 1,
      "product_name": "Human Artistic Tee - Off-White",
      "size": "M",
      "previous_stock": 5,
      "new_stock": 10,
      "change_amount": 5,
      "reason": "admin_update",
      "admin_username": "admin",
      "created_at": "2026-03-17T10:00:00Z"
    }
  ]
}
```

---

### Admin Analytics Endpoints

#### GET /api/admin/analytics
**Purpose**: Get dashboard analytics

**Headers**: `Authorization: Bearer <token>`

**Response** (200):
```json
{
  "ok": true,
  "revenue": {
    "total": 15000.50,
    "thisMonth": 5000.00,
    "thisWeek": 1200.00,
    "today": 250.00
  },
  "orders": {
    "total": 500,
    "byStatus": {
      "pending": 10,
      "paid": 5,
      "confirmed": 480,
      "cancelled": 5
    }
  },
  "topProducts": [
    {
      "product_id": 1,
      "product_name": "Human Artistic Tee - Off-White",
      "quantity_sold": 150
    }
  ],
  "topSizes": [
    { "size": "M", "quantity_sold": 200 },
    { "size": "L", "quantity_sold": 180 },
    { "size": "S", "quantity_sold": 80 },
    { "size": "XL", "quantity_sold": 40 }
  ],
  "recentOrders": [
    {
      "order_id": "ALVIS-1234567890",
      "customer_name": "John Doe",
      "product_name": "Human Artistic Tee - Off-White",
      "size": "M",
      "quantity": 2,
      "total_amount": 39.98,
      "status": "confirmed",
      "created_at": "2026-03-17T10:00:00Z"
    }
  ]
}
```

---

## Frontend Architecture

### Component Structure

```
frontend/src/
├── admin/
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── OrdersPage.jsx
│   │   ├── StockPage.jsx
│   │   └── AnalyticsPage.jsx
│   ├── components/
│   │   ├── AdminLayout.jsx
│   │   ├── AdminNav.jsx
│   │   ├── OrdersTable.jsx
│   │   ├── OrderFilters.jsx
│   │   ├── StockTable.jsx
│   │   ├── StockEditor.jsx
│   │   ├── AnalyticsCard.jsx
│   │   └── ProtectedRoute.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useOrders.js
│   │   ├── useStock.js
│   │   └── useAnalytics.js
│   └── utils/
│       ├── api.js
│       └── auth.js
```

### Routes

```javascript
/admin/login          → LoginPage (public)
/admin/dashboard      → DashboardPage (protected)
/admin/orders         → OrdersPage (protected)
/admin/stock          → StockPage (protected)
/admin/analytics      → AnalyticsPage (protected)
```

### Authentication Flow

```
1. User visits /admin/login
2. User enters credentials
3. Frontend sends POST /api/auth/login
4. Backend validates credentials
5. Backend returns JWT token
6. Frontend stores token in localStorage
7. Frontend redirects to /admin/dashboard
8. All subsequent requests include token in Authorization header
9. Backend middleware validates token on each request
10. On logout, frontend clears token and redirects to login
```

## Security Measures

### 1. JWT Token Security
- **Algorithm**: HS256
- **Secret**: 32+ character random string from environment variable
- **Expiration**: 8 hours
- **Payload**: `{ adminId, username, iat, exp }`
- **Storage**: localStorage (frontend)

### 2. Password Security
- **Hashing**: bcrypt with cost factor 12
- **No plaintext storage**
- **Password requirements**: Minimum 8 characters (enforced on admin creation)

### 3. Rate Limiting
- **Login endpoint**: 5 attempts per IP per 15 minutes
- **Implementation**: express-rate-limit middleware
- **Storage**: In-memory (can upgrade to Redis)

### 4. Input Validation
- **Library**: Joi or Zod
- **Validation points**: All POST/PATCH/PUT endpoints
- **Sanitization**: Trim strings, validate types, check ranges

### 5. CORS Configuration
```javascript
cors({
  origin: process.env.ADMIN_FRONTEND_URL || 'http://localhost:5175',
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE']
})
```

### 6. SQL Injection Prevention
- **Use parameterized queries** (already implemented with better-sqlite3)
- **No string concatenation** in SQL queries
- **Validate all inputs** before database operations

### 7. Transaction-Based Stock Updates
```javascript
const updateStock = db.transaction((productId, size, quantity) => {
  // Lock row for update
  const current = db.prepare(
    'SELECT stock FROM product_sizes WHERE product_id = ? AND size = ? FOR UPDATE'
  ).get(productId, size)
  
  if (current.stock < quantity) {
    throw new Error('Insufficient stock')
  }
  
  // Update stock
  db.prepare(
    'UPDATE product_sizes SET stock = stock - ? WHERE product_id = ? AND size = ?'
  ).run(quantity, productId, size)
  
  // Log history
  db.prepare(
    'INSERT INTO stock_history (product_id, size, previous_stock, new_stock, change_amount, reason) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(productId, size, current.stock, current.stock - quantity, -quantity, 'order_placed')
})
```

## Implementation Notes

### Phase 1: Backend Security & Auth
1. Create admin table and seed initial admin
2. Implement JWT authentication service
3. Create auth middleware
4. Add rate limiting
5. Add input validation middleware

### Phase 2: Admin API Endpoints
1. Implement /api/admin/orders endpoints
2. Implement /api/admin/stock endpoints
3. Implement /api/admin/analytics endpoints
4. Add audit logging

### Phase 3: Frontend Admin Dashboard
1. Create admin layout and navigation
2. Implement login page
3. Implement protected route wrapper
4. Create orders management page
5. Create stock management page
6. Create analytics dashboard

### Phase 4: Testing & Security Audit
1. Test authentication flow
2. Test rate limiting
3. Test transaction-based stock updates
4. Security audit of all endpoints
5. Load testing

## Dependencies

### Backend
- `jsonwebtoken`: JWT token generation and validation
- `bcrypt`: Password hashing
- `express-rate-limit`: Rate limiting
- `joi` or `zod`: Input validation
- `express-validator`: Request validation middleware

### Frontend
- `react-router-dom`: Routing (already installed)
- `axios` or `fetch`: API calls
- `recharts` or `chart.js`: Analytics charts (optional)

## Configuration

### Environment Variables

```env
# Admin Authentication
JWT_SECRET=your-32-character-secret-key-here
JWT_EXPIRES_IN=8h
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=<bcrypt-hash>

# CORS
ADMIN_FRONTEND_URL=http://localhost:5175

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=5
```

## Success Metrics

1. **Security**: All critical vulnerabilities from code review resolved
2. **Performance**: Stock updates complete in <100ms with transactions
3. **Usability**: Admin can complete common tasks (view orders, update stock) in <3 clicks
4. **Reliability**: No race conditions in concurrent stock updates
5. **Auditability**: All admin actions logged with timestamp and user
