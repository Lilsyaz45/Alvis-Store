# E-Commerce Cart & Authentication - Technical Design

## Architecture Overview

### System Components
```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                     │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ CartContext  │  │ AuthContext  │  │  Components  │  │
│  │ (State Mgmt) │  │ (User State) │  │  (UI Layer)  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                  │                  │          │
│         └──────────────────┴──────────────────┘          │
│                           │                              │
│                    ┌──────▼──────┐                       │
│                    │  API Client │                       │
│                    └──────┬──────┘                       │
└───────────────────────────┼──────────────────────────────┘
                            │ HTTP/JSON
┌───────────────────────────▼──────────────────────────────┐
│                    Backend (Node.js)                      │
├─────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │  Routes  │  │Middleware│  │ Services │  │  Models │ │
│  │ (API)    │  │(Auth/Val)│  │(Business)│  │  (Data) │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘ │
│       └─────────────┴─────────────┴─────────────┘       │
│                           │                              │
└───────────────────────────┼──────────────────────────────┘
                            │
┌───────────────────────────▼──────────────────────────────┐
│                  Database (SQLite)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │customers │  │  orders  │  │ products │  │auth_logs│ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
└─────────────────────────────────────────────────────────┘
```

## Database Schema

### customers
```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME,
  is_active BOOLEAN DEFAULT 1
);
CREATE INDEX idx_customers_email ON customers(email);
```

### orders (Modified)
```sql
-- Remove UNIQUE constraint from order_id
-- Multiple items can share same order_id
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL,  -- NOT UNIQUE
  product_id INTEGER NOT NULL,
  size TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  total_amount REAL NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT,
  customer_id INTEGER,  -- Link to customers table
  status TEXT DEFAULT 'pending',
  payment_status TEXT DEFAULT 'pending',
  type TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
CREATE INDEX idx_orders_order_id ON orders(order_id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
```

### auth_events
```sql
CREATE TABLE auth_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER,
  event_type TEXT NOT NULL,
  email TEXT,
  ip_address TEXT,
  success BOOLEAN,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
CREATE INDEX idx_auth_events_customer_id ON auth_events(customer_id);
```

## API Endpoints

### Authentication
```
POST   /api/customer/auth/register
POST   /api/customer/auth/login
POST   /api/customer/auth/logout
GET    /api/customers/profile (requires auth)
```

### Orders
```
POST   /api/orders (supports multi-item)
GET    /api/orders/:orderId
```

### Cart Validation
```
POST   /api/cart/validate (check stock for all items)
```

## Frontend Architecture

### Context Providers

#### CartContext
```javascript
{
  cart: [
    {
      id: 'product-id',
      dbId: 1,
      name: 'Product Name',
      color: 'Color',
      size: 'M',
      quantity: 2,
      price: 19.99,
      imageSrc: '/path/to/image'
    }
  ],
  addToCart: (product, size, quantity) => {},
  removeFromCart: (productId, size) => {},
  updateQuantity: (productId, size, quantity) => {},
  clearCart: () => {},
  getTotalItems: () => number,
  getTotalPrice: () => number
}
```

#### AuthContext
```javascript
{
  customer: {
    id: 1,
    email: 'user@example.com',
    name: 'John Doe',
    phone: '1234567890',
    address: 'Street, City'
  },
  isAuthenticated: boolean,
  loading: boolean,
  login: (token) => {},
  logout: () => {},
  updateCustomer: (data) => {}
}
```

### Component Structure
```
App.jsx
├── NavBar (shows cart count, login/logout)
├── HeroProductWindow
├── CollectionGrid (with Add to Cart buttons)
├── Cart Modal
│   ├── Cart Items List
│   ├── Quantity Controls
│   └── Checkout Button
├── CartCheckoutModal
│   ├── Delivery Info (editable)
│   ├── Order Summary
│   └── Confirm Button
├── LoginModal
│   ├── Email/Password Form
│   └── Switch to Register
├── RegisterModal
│   ├── Full Registration Form
│   └── Switch to Login
├── PaymentModal
└── InvoiceModal
```

## State Management

### Cart State (LocalStorage + Context)
- Persists in localStorage as JSON
- Loaded on app mount
- Synced on every change
- Cleared after successful order

### Auth State (Context + API)
- Token stored in localStorage
- Customer data fetched on mount if token exists
- Token sent in Authorization header
- Cleared on logout

## Data Validation

### Frontend Validation
```javascript
// Registration
- name: 1-100 chars, required
- email: valid email format, required
- phone: 8-20 chars, required
- address: 1-500 chars, required
- password: 8+ chars, uppercase, lowercase, number, required
- confirmPassword: must match password

// Cart
- quantity: positive integer, <= available stock
- size: must be valid size option
```

### Backend Validation (Joi)
```javascript
registerSchema: {
  email: Joi.string().email().required(),
  password: Joi.string().min(8)
    .pattern(/[A-Z]/)
    .pattern(/[a-z]/)
    .pattern(/\d/)
    .required(),
  name: Joi.string().min(1).max(100).required(),
  phone: Joi.string().min(8).max(20).required(),
  address: Joi.string().min(1).max(500).required()
}

createOrderSchema: {
  items: Joi.array().items({
    productId: Joi.number().required(),
    size: Joi.string().valid('S','M','L','XL').required(),
    quantity: Joi.number().positive().required()
  }),
  customerName: Joi.string().min(2).max(100).required(),
  customerEmail: Joi.string().email().required(),
  customerPhone: Joi.string().min(8).max(20).required(),
  customerAddress: Joi.string().min(1).max(500).required(),
  type: Joi.string().valid('pre-order', 'order').required()
}
```

## Security Measures

### Password Security
- Bcrypt hashing with salt rounds: 10
- Never store plain text passwords
- Password strength requirements enforced

### JWT Authentication
```javascript
{
  customerId: 123,
  email: 'user@example.com',
  iat: 1234567890,
  exp: 1234654290  // 24 hours
}
```

### Rate Limiting
- Login endpoint: 5 attempts per 15 minutes per IP
- Registration: 3 attempts per hour per IP

### Input Sanitization
- All inputs validated with Joi
- SQL injection prevented by parameterized queries
- XSS prevented by React's built-in escaping

## Error Handling

### Frontend
```javascript
try {
  const response = await fetch('/api/endpoint')
  const data = await response.json()
  
  if (!response.ok) {
    // Handle specific error codes
    if (response.status === 400 && data.details) {
      // Show validation errors
    } else if (response.status === 401) {
      // Redirect to login
    } else {
      // Show generic error
    }
  }
} catch (error) {
  // Network error
  showToast('Connection error. Please try again.')
}
```

### Backend
```javascript
// Validation errors
res.status(400).json({
  ok: false,
  error: 'Validation failed',
  details: ['Field X is required', 'Field Y is invalid']
})

// Authentication errors
res.status(401).json({
  ok: false,
  error: 'Invalid credentials'
})

// Server errors
res.status(500).json({
  ok: false,
  error: 'Internal server error'
})
```

## Performance Considerations

### Frontend
- Debounce cart updates
- Lazy load modals
- Memoize expensive calculations
- Virtual scrolling for large carts (future)

### Backend
- Database indexes on frequently queried fields
- Transaction batching for multi-item orders
- Connection pooling
- Response caching for product data

## Testing Strategy

### Unit Tests
- Cart operations (add, remove, update)
- Auth functions (login, register, logout)
- Validation schemas
- Price calculations

### Integration Tests
- Complete checkout flow
- Authentication flow
- Stock validation
- Order creation

### Manual Testing Checklist
- [ ] Add items to cart
- [ ] Cart persists on refresh
- [ ] Register new account
- [ ] Login with account
- [ ] Edit delivery info at checkout
- [ ] Complete multi-item order
- [ ] Payment processing
- [ ] Stock deduction
- [ ] Invoice generation

## Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] JWT secret set
- [ ] Rate limiting enabled
- [ ] CORS configured
- [ ] HTTPS enforced
- [ ] Error logging enabled
- [ ] Backup strategy in place
