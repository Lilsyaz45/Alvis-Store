# API Documentation

Base URL: `http://localhost:4000`

## Table of Contents
- [Authentication](#authentication)
- [Customer Management](#customer-management)
- [Products](#products)
- [Orders](#orders)
- [Admin](#admin)
- [Error Handling](#error-handling)

---

## Authentication

### Customer Registration
Register a new customer account.

**Endpoint:** `POST /api/customer/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "address": "123 Main St, City, Country",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "customer": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Errors:**
- `400` - Validation error (missing fields, invalid email, weak password)
- `409` - Email already exists
- `500` - Server error

---

### Customer Login
Authenticate and receive a JWT token.

**Endpoint:** `POST /api/customer/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "customer": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Rate Limiting:** 5 attempts per 15 minutes per IP

**Errors:**
- `401` - Invalid credentials
- `429` - Too many attempts
- `500` - Server error

---

### Customer Logout
Log out the current user (logs event).

**Endpoint:** `POST /api/customer/auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "message": "Logged out successfully"
}
```

---

### Password Reset Request
Request a password reset link.

**Endpoint:** `POST /api/customer/auth/forgot-password`

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "message": "Password reset link sent to email"
}
```

---

### Password Reset
Reset password using token from email.

**Endpoint:** `POST /api/customer/auth/reset-password`

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "message": "Password reset successfully"
}
```

---

## Customer Management

### Get Customer Profile
Get the authenticated customer's profile.

**Endpoint:** `GET /api/customers/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "customer": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St, City, Country",
    "created_at": "2026-03-20T10:00:00.000Z",
    "last_login": "2026-03-23T08:30:00.000Z"
  }
}
```

**Errors:**
- `401` - Unauthorized (invalid or missing token)
- `404` - Customer not found
- `500` - Server error

---

### Update Customer Profile
Update the authenticated customer's profile.

**Endpoint:** `PATCH /api/customers/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "9876543210",
  "address": "456 New St, City, Country"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "customer": {
    "id": 1,
    "name": "John Updated",
    "email": "john@example.com",
    "phone": "9876543210",
    "address": "456 New St, City, Country"
  }
}
```

---

### Change Password
Change the authenticated customer's password.

**Endpoint:** `POST /api/customers/change-password`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "message": "Password changed successfully"
}
```

---

## Products

### List Products
Get all products with stock information.

**Endpoint:** `GET /api/products`

**Response:** `200 OK`
```json
{
  "ok": true,
  "products": [
    {
      "id": 1,
      "name": "Human Artistic Tee",
      "color": "Off-White",
      "price": 19.99,
      "image": "shirt-sample.png",
      "description": "Soft heavyweight cotton...",
      "created_at": "2026-03-20T10:00:00.000Z",
      "sizes": [
        { "size": "S", "stock": 10 },
        { "size": "M", "stock": 15 },
        { "size": "L", "stock": 20 },
        { "size": "XL", "stock": 8 }
      ]
    }
  ]
}
```

---

### Get Product by ID
Get a single product with stock information.

**Endpoint:** `GET /api/products/:id`

**Response:** `200 OK`
```json
{
  "ok": true,
  "product": {
    "id": 1,
    "name": "Human Artistic Tee",
    "color": "Off-White",
    "price": 19.99,
    "image": "shirt-sample.png",
    "description": "Soft heavyweight cotton...",
    "sizes": [
      { "size": "S", "stock": 10 },
      { "size": "M", "stock": 15 }
    ]
  }
}
```

---

## Orders

### Create Order
Create a new order (single or multi-item).

**Endpoint:** `POST /api/orders`

**Request Body:**
```json
{
  "items": [
    {
      "productId": 1,
      "size": "M",
      "quantity": 2
    },
    {
      "productId": 2,
      "size": "L",
      "quantity": 1
    }
  ],
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "1234567890",
  "customerAddress": "123 Main St",
  "type": "order"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "orderId": "ALVIS-1234567890-abc123",
  "amount": 59.97,
  "qrImage": "data:image/png;base64,...",
  "deeplink": "https://payway.com/...",
  "message": "Order created successfully"
}
```

**Errors:**
- `400` - Validation error or insufficient stock
- `404` - Product not found
- `500` - Server error

---

### Get Orders
Get orders for the authenticated customer.

**Endpoint:** `GET /api/orders`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` - Filter by status (pending, confirmed, shipped, delivered, cancelled)
- `limit` - Number of results (default: 50)
- `offset` - Pagination offset (default: 0)

**Response:** `200 OK`
```json
{
  "ok": true,
  "orders": [
    {
      "id": 1,
      "order_id": "ALVIS-1234567890-abc123",
      "product_id": 1,
      "size": "M",
      "quantity": 2,
      "total_amount": 39.98,
      "customer_name": "John Doe",
      "status": "confirmed",
      "payment_status": "paid",
      "created_at": "2026-03-23T10:00:00.000Z",
      "product_name": "Human Artistic Tee",
      "product_color": "Off-White",
      "product_image": "shirt-sample.png"
    }
  ]
}
```

---

### Get Order by ID
Get a specific order details.

**Endpoint:** `GET /api/orders/:orderId`

**Response:** `200 OK`
```json
{
  "ok": true,
  "order": {
    "order_id": "ALVIS-1234567890-abc123",
    "items": [
      {
        "product_name": "Human Artistic Tee",
        "product_color": "Off-White",
        "size": "M",
        "quantity": 2,
        "price": 19.99,
        "subtotal": 39.98
      }
    ],
    "total_amount": 39.98,
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "customer_phone": "1234567890",
    "customer_address": "123 Main St",
    "status": "confirmed",
    "payment_status": "paid",
    "created_at": "2026-03-23T10:00:00.000Z"
  }
}
```

---

## Admin

### Admin Login
Authenticate as admin.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

---

### Get Analytics
Get dashboard analytics.

**Endpoint:** `GET /api/admin/analytics`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Response:** `200 OK`
```json
{
  "revenue": {
    "total": 15234.50,
    "month": 5432.10,
    "week": 1234.50,
    "day": 234.50
  },
  "orders": {
    "total": 150,
    "pending": 5,
    "confirmed": 120,
    "shipped": 20,
    "delivered": 3,
    "cancelled": 2
  },
  "topProducts": [
    {
      "product_name": "Human Artistic Tee",
      "product_color": "Off-White",
      "total_quantity": 45,
      "total_revenue": 899.55
    }
  ],
  "topSizes": [
    { "size": "M", "total_quantity": 67 },
    { "size": "L", "total_quantity": 54 }
  ],
  "recentOrders": [...]
}
```

---

### Get Admin Orders
Get all orders with filtering.

**Endpoint:** `GET /api/admin/orders`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `status` - Filter by status
- `startDate` - Filter by start date (YYYY-MM-DD)
- `endDate` - Filter by end date (YYYY-MM-DD)
- `search` - Search by order ID, customer name, or product
- `limit` - Results per page (default: 25)
- `offset` - Pagination offset

**Response:** `200 OK`
```json
{
  "orders": [...],
  "total": 150,
  "limit": 25,
  "offset": 0
}
```

---

### Update Order Status
Update an order's status.

**Endpoint:** `PATCH /api/admin/orders/:orderId/status`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "message": "Order status updated",
  "order": {...}
}
```

---

### Get Stock
Get all products with stock levels.

**Endpoint:** `GET /api/admin/stock`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Response:** `200 OK`
```json
{
  "products": [
    {
      "id": 1,
      "name": "Human Artistic Tee",
      "color": "Off-White",
      "sizes": [
        { "size": "S", "stock": 10 },
        { "size": "M", "stock": 15 }
      ]
    }
  ]
}
```

---

### Bulk Stock Update
Update stock for multiple products.

**Endpoint:** `POST /api/admin/stock/bulk`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
[
  {
    "productId": 1,
    "size": "M",
    "stock": 20,
    "reason": "Restocking"
  },
  {
    "productId": 2,
    "size": "L",
    "stock": 15,
    "reason": "Inventory adjustment"
  }
]
```

**Response:** `200 OK`
```json
{
  "ok": true,
  "message": "Stock updated for 2 items",
  "updated": 2
}
```

---

### Export Orders
Export orders to CSV.

**Endpoint:** `GET /api/admin/orders/export`

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `status` - Filter by status
- `startDate` - Filter by start date
- `endDate` - Filter by end date

**Response:** `200 OK` (CSV file)
```csv
Order ID,Product,Size,Quantity,Total,Customer Name,Email,Phone,Status,Payment Status,Created At
ALVIS-123...,Human Artistic Tee Off-White,M,2,39.98,John Doe,john@example.com,1234567890,confirmed,paid,2026-03-23 10:00:00
```

---

## Error Handling

### Error Response Format
All errors follow this format:

```json
{
  "ok": false,
  "error": "Error message description"
}
```

### HTTP Status Codes
- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (e.g., email already exists)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

### Common Error Messages
- `"Invalid credentials"` - Wrong email/password
- `"Email already exists"` - Registration with existing email
- `"Insufficient stock"` - Not enough stock for order
- `"Invalid token"` - Expired or malformed JWT
- `"Too many login attempts"` - Rate limit exceeded
- `"Validation error"` - Missing or invalid fields

---

## Rate Limiting

### Login Endpoints
- **Customer Login:** 5 attempts per 15 minutes per IP
- **Admin Login:** 5 attempts per 15 minutes per IP

### General API
- No rate limiting on other endpoints (consider adding in production)

---

## Authentication

### JWT Token
- **Expiration:** 24 hours
- **Header Format:** `Authorization: Bearer <token>`
- **Payload:**
  ```json
  {
    "customerId": 1,
    "email": "john@example.com",
    "iat": 1234567890,
    "exp": 1234654290
  }
  ```

### Token Refresh
- Tokens are not automatically refreshed
- Users must log in again after expiration
- Consider implementing refresh tokens for production

---

## Webhooks

### PayWay Payment Callback
PayWay sends a callback to your server when payment is completed.

**Endpoint:** `POST /api/payment/callback`

**Request Body:**
```json
{
  "tran_id": "ALVIS-1234567890-abc123",
  "status": "0",
  "amount": "39.98"
}
```

**Status Codes:**
- `0` - Success
- `1` - Pending
- `2` - Failed

---

## Testing

### Test Mode
When `PAYWAY_TEST_MODE=true`, the system uses mock QR codes instead of real PayWay API calls.

### Test Credentials
- **Admin:** username: `admin`, password: `Sya@112233`
- **Customer:** Register any email/password

### Sample cURL Requests

**Register:**
```bash
curl -X POST http://localhost:4000/api/customer/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "address": "123 Test St",
    "password": "TestPass123!"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:4000/api/customer/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

**Get Products:**
```bash
curl http://localhost:4000/api/products
```

**Create Order:**
```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"productId": 1, "size": "M", "quantity": 1}],
    "customerName": "Test User",
    "customerEmail": "test@example.com",
    "customerPhone": "1234567890",
    "customerAddress": "123 Test St",
    "type": "order"
  }'
```

---

**Version:** 1.0.0  
**Last Updated:** March 23, 2026
