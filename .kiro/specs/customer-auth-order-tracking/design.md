# Design Document - Customer Authentication & Order Tracking

## Overview

This design document outlines the implementation of customer account management and order tracking capabilities for the e-commerce platform. The system enables customers to create accounts, authenticate securely, view their complete order history, track order status in real-time, and access past invoices. The design maintains backward compatibility with existing guest checkout while providing a seamless authenticated experience.

### Key Features
- Secure customer registration and login with JWT-based sessions
- Customer dashboard displaying account information and order history
- Real-time order status tracking with email notifications
- Automatic invoice generation and PDF download capability
- Order claiming for existing customers linking pre-account orders
- Rate-limited authentication with account lockout protection
- Comprehensive audit logging for security compliance

---

## Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  Customer Frontend (React)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Register     │  │ Login        │  │ Dashboard    │      │
│  │ Modal        │  │ Modal        │  │ (Protected)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Order        │  │ Order        │  │ Invoice      │      │
│  │ History      │  │ Details      │  │ Download     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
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
│  │ Auth Routes  │  │ Customer     │  │ Order Routes │      │
│  │ /api/auth/*  │  │ Routes       │  │ /api/orders/*│      │
│  │              │  │ /api/profile │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Services: Auth, Customer, Orders, Invoices, Email    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database (SQLite)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ customers    │  │ orders       │  │ invoices     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ order_status │  │ auth_events  │  │ products     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
Registration:
1. User submits email, password, name
2. Validate input and password strength
3. Check email uniqueness
4. Hash password with bcrypt
5. Create customer record
6. Send confirmation email
7. Return success

Login:
1. User submits email, password
2. Check rate limiting
3. Retrieve customer by email
4. Verify password against hash
5. Generate JWT token (24h expiration)
6. Update last_login timestamp
7. Return token

Protected Request:
1. Client includes token in Authorization header
2. Middleware validates token signature
3. Middleware checks expiration
4. Middleware extracts customer_id
5. Route handler processes request
6. Response sent with token

Logout:
1. Client removes token from localStorage
2. Optional: Backend can maintain token blacklist
3. Redirect to home page
```

---

## Components and Interfaces

### Backend API Endpoints

#### Authentication Endpoints

**POST /api/auth/register**
- Register a new customer account
- Request: `{ email, password, name }`
- Response: `{ ok: true, message: "Registration successful" }`
- Errors: duplicate email, weak password, validation errors

**POST /api/auth/login**
- Authenticate customer and return JWT token
- Request: `{ email, password }`
- Response: `{ ok: true, token, expiresIn: 86400 }`
- Errors: invalid credentials, account locked, rate limited

**POST /api/auth/logout**
- Invalidate current session
- Headers: `Authorization: Bearer <token>`
- Response: `{ ok: true }`

**POST /api/auth/refresh**
- Refresh JWT token before expiration
- Headers: `Authorization: Bearer <token>`
- Response: `{ ok: true, token, expiresIn: 86400 }`

**POST /api/auth/forgot-password**
- Request password reset link
- Request: `{ email }`
- Response: `{ ok: true, message: "Reset link sent to email" }`

**POST /api/auth/reset-password**
- Reset password with valid token
- Request: `{ token, newPassword }`
- Response: `{ ok: true, message: "Password reset successful" }`
- Errors: invalid token, expired token, weak password

#### Customer Profile Endpoints

**GET /api/customers/profile**
- Get authenticated customer's profile
- Headers: `Authorization: Bearer <token>`
- Response: `{ ok: true, customer: { id, email, name, createdAt, lastLogin } }`

**PUT /api/customers/profile**
- Update customer profile information
- Headers: `Authorization: Bearer <token>`
- Request: `{ name, email }` (optional fields)
- Response: `{ ok: true, customer: { ... } }`

#### Order Endpoints

**GET /api/customers/orders**
- Get all orders for authenticated customer
- Headers: `Authorization: Bearer <token>`
- Query: `?page=1&limit=20&status=pending`
- Response: `{ ok: true, orders: [...], pagination: { page, limit, total } }`

**GET /api/customers/orders/:orderId**
- Get detailed order information
- Headers: `Authorization: Bearer <token>`
- Response: `{ ok: true, order: { id, items, status, statusHistory, shippingAddress, total } }`

**POST /api/customers/orders/claim**
- Claim existing order by email verification
- Headers: `Authorization: Bearer <token>`
- Request: `{ orderId, verificationCode }`
- Response: `{ ok: true, order: { ... } }`

#### Invoice Endpoints

**GET /api/customers/invoices/:invoiceId**
- Get invoice details
- Headers: `Authorization: Bearer <token>`
- Response: `{ ok: true, invoice: { id, number, date, items, total, pdfPath } }`

**GET /api/customers/invoices/:invoiceId/download**
- Download invoice as PDF
- Headers: `Authorization: Bearer <token>`
- Response: PDF file with Content-Disposition: attachment

### Frontend Components

**RegisterModal**
- Form with email, password, name fields
- Password strength indicator
- Email validation
- Submit and error handling

**LoginModal**
- Form with email and password fields
- Remember me option
- Forgot password link
- Submit and error handling

**CustomerDashboard**
- Display customer profile (name, email, join date)
- Quick stats (total orders, total spent)
- Recent orders preview
- Navigation to full order history

**OrderHistory**
- Paginated list of customer's orders
- Sortable by date, status, amount
- Filter by status
- Click to view details

**OrderDetails**
- Order ID, date, total amount
- Order items with quantities and prices
- Current status with timestamp
- Status history timeline
- Shipping address
- Tracking information (if shipped)
- Invoice download link

**InvoiceViewer**
- Display invoice details
- PDF download button
- Print functionality

**ForgotPasswordModal**
- Email input field
- Submit button
- Success/error messages

**ResetPasswordPage**
- Password reset form
- New password and confirm password fields
- Password strength indicator
- Submit button

---

## Data Models

### Database Schema

#### Customers Table
```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME,
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until DATETIME,
  is_active BOOLEAN DEFAULT 1
);

CREATE INDEX idx_customers_email ON customers(email);
```

#### Orders Table (Modified)
```sql
ALTER TABLE orders ADD COLUMN customer_id INTEGER;
ALTER TABLE orders ADD FOREIGN KEY (customer_id) REFERENCES customers(id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
```

#### Invoices Table
```sql
CREATE TABLE invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL UNIQUE,
  invoice_number TEXT UNIQUE NOT NULL,
  generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  pdf_path TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

CREATE INDEX idx_invoices_order_id ON invoices(order_id);
```

#### OrderStatus Table
```sql
CREATE TABLE order_status (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  status TEXT NOT NULL,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

CREATE INDEX idx_order_status_order_id ON order_status(order_id);
```

#### AuthEvents Table (Audit Logging)
```sql
CREATE TABLE auth_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER,
  event_type TEXT NOT NULL,
  email TEXT,
  ip_address TEXT,
  user_agent TEXT,
  success BOOLEAN,
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE INDEX idx_auth_events_customer_id ON auth_events(customer_id);
CREATE INDEX idx_auth_events_created_at ON auth_events(created_at);
```

#### PasswordResetTokens Table
```sql
CREATE TABLE password_reset_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
```

### Data Models (Application Layer)

**Customer Model**
```javascript
{
  id: number,
  email: string,
  passwordHash: string,
  name: string,
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date | null,
  failedLoginAttempts: number,
  lockedUntil: Date | null,
  isActive: boolean
}
```

**Order Model** (Extended)
```javascript
{
  id: number,
  customerId: number | null,
  orderId: string,
  items: OrderItem[],
  totalAmount: number,
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
  statusHistory: OrderStatusEntry[],
  shippingAddress: Address,
  trackingNumber: string | null,
  carrier: string | null,
  estimatedDeliveryDate: Date | null,
  createdAt: Date,
  updatedAt: Date
}
```

**Invoice Model**
```javascript
{
  id: number,
  orderId: number,
  invoiceNumber: string,
  generatedAt: Date,
  pdfPath: string,
  items: OrderItem[],
  subtotal: number,
  tax: number,
  total: number,
  customerInfo: {
    name: string,
    email: string,
    address: Address
  }
}
```

**OrderStatusEntry Model**
```javascript
{
  id: number,
  orderId: number,
  status: string,
  changedAt: Date,
  notes: string | null
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Registration Creates Account
*For any* valid email, password, and name, submitting a registration request should result in a new customer record in the database with the provided email and name.

**Validates: Requirements 1.1, 1.4, 10.1**

### Property 2: Duplicate Email Prevention
*For any* email that already exists in the system, attempting to register with that email should return an error and not create a new account.

**Validates: Requirements 1.2**

### Property 3: Password Strength Validation
*For any* password that does not meet security requirements (minimum 8 characters, uppercase, lowercase, number), the system should reject it and return a validation error.

**Validates: Requirements 1.3**

### Property 4: Password Hashing
*For any* customer account, the stored password_hash should be different from the plaintext password and should be a valid bcrypt hash.

**Validates: Requirements 1.4, 9.1**

### Property 5: Registration Email Notification
*For any* successful registration, an email should be sent to the registered email address.

**Validates: Requirements 1.5, 11.1**

### Property 6: Valid Credentials Generate Token
*For any* customer with valid email and password credentials, submitting a login request should return a valid JWT token with 24-hour expiration.

**Validates: Requirements 2.1, 2.2, 12.1**

### Property 7: Invalid Credentials Rejected
*For any* invalid email or password combination, the system should return an authentication error without revealing whether the email exists.

**Validates: Requirements 2.3**

### Property 8: Login Timestamp Recording
*For any* successful login, the customer's last_login timestamp should be updated to the current time.

**Validates: Requirements 2.4**

### Property 9: Rate Limiting on Login
*For any* email address, after 5 failed login attempts within 15 minutes, subsequent login attempts should be rejected until the window expires.

**Validates: Requirements 2.5**

### Property 10: Account Unlock After Timeout
*For any* locked customer account, after 15 minutes have passed since the lock, the account should be unlocked and login attempts should be accepted again.

**Validates: Requirements 2.6**

### Property 11: Token Invalidation on Logout
*For any* customer who logs out, using the previous token in subsequent requests should return a 401 Unauthorized error.

**Validates: Requirements 3.1, 3.3**

### Property 12: Password Reset Email Sent
*For any* password reset request with a valid email, an email should be sent containing a password reset link.

**Validates: Requirements 4.1, 11.2**

### Property 13: Reset Link Expiration
*For any* password reset link, if more than 1 hour has passed since generation, attempting to use the link should return an error.

**Validates: Requirements 4.2, 4.6**

### Property 14: Password Reset Updates Hash
*For any* successful password reset, the customer's password_hash should be updated and login with the new password should succeed.

**Validates: Requirements 4.4**

### Property 15: Password Reset Invalidates Tokens
*For any* customer whose password is reset, all previously issued JWT tokens should no longer be valid for authentication.

**Validates: Requirements 4.5, 9.5**

### Property 16: Dashboard Shows Customer Info
*For any* authenticated customer accessing the dashboard, the response should include the customer's name, email, and account creation date.

**Validates: Requirements 5.1**

### Property 17: Orders Sorted by Recency
*For any* customer with multiple orders, the order list should be sorted with most recent orders first.

**Validates: Requirements 5.2**

### Property 18: Order List Contains Required Fields
*For any* order in the customer's order list, the response should include order ID, order date, total amount, and current status.

**Validates: Requirements 5.3**

### Property 19: Empty Order List Message
*For any* customer with no orders, accessing the order list should display a message indicating no orders have been placed.

**Validates: Requirements 5.4**

### Property 20: Order Details Completeness
*For any* order, viewing order details should display items with quantities, prices, and shipping address.

**Validates: Requirements 5.5**

### Property 21: Customer Order Isolation
*For any* customer, the order list should only include orders where customer_id matches the authenticated customer's ID.

**Validates: Requirements 5.6, 8.2**

### Property 22: Order Status Display
*For any* order, the current status should be one of: pending, processing, shipped, delivered, or cancelled.

**Validates: Requirements 6.1**

### Property 23: Status Timestamp Display
*For any* order status, the response should include the date and time when the order entered that status.

**Validates: Requirements 6.2**

### Property 24: Status Change Notification
*For any* order status change, an email notification should be sent to the customer with the new status.

**Validates: Requirements 6.3, 11.3**

### Property 25: Tracking Info for Shipped Orders
*For any* order with status "shipped", the response should include tracking information (carrier and tracking number) if available.

**Validates: Requirements 6.4**

### Property 26: Estimated Delivery Date
*For any* order with status "shipped", the response should include an estimated delivery date.

**Validates: Requirements 6.5**

### Property 27: Cancellation Reason Display
*For any* order with status "cancelled", the response should include the reason for cancellation.

**Validates: Requirements 6.6**

### Property 28: Invoice Link Display
*For any* order, the order details response should include a link to download the invoice as PDF.

**Validates: Requirements 7.1**

### Property 29: Invoice PDF Generation
*For any* invoice download request, a PDF should be generated containing order details, items, pricing, taxes, and payment method.

**Validates: Requirements 7.2**

### Property 30: Invoice Access Control
*For any* invoice access request, the system should verify the authenticated customer owns the associated order before allowing access.

**Validates: Requirements 7.3**

### Property 31: Automatic Invoice Generation
*For any* new order created, an invoice should be automatically generated and stored in the invoices table.

**Validates: Requirements 7.4**

### Property 32: Invoice Listing
*For any* customer, accessing the invoices endpoint should return all invoices associated with that customer's orders.

**Validates: Requirements 7.5**

### Property 33: Invoice Content Completeness
*For any* generated invoice, it should include invoice number, date, and customer information.

**Validates: Requirements 7.6**

### Property 34: Customer Record Creation
*For any* new customer account, a unique customer_id should be assigned and stored in the database.

**Validates: Requirements 8.1, 10.1**

### Property 35: Order-Customer Linking
*For any* order placed by a logged-in customer, the order record should have customer_id set to the authenticated customer's ID.

**Validates: Requirements 8.2**

### Property 36: Order Claiming
*For any* existing order with a matching email, a customer should be able to claim the order after email verification.

**Validates: Requirements 8.4**

### Property 37: JWT Token Expiration
*For any* JWT token, if the current time is after the token's expiration time, the token should be rejected with a 401 error.

**Validates: Requirements 9.4, 12.2**

### Property 38: Token Refresh
*For any* valid JWT token that has not yet expired, a refresh request should return a new token with updated expiration.

**Validates: Requirements 12.5**

### Property 39: Multiple Concurrent Sessions
*For any* customer, logging in from multiple devices should create separate JWT tokens, each valid independently.

**Validates: Requirements 12.4**

### Property 40: Audit Logging
*For any* authentication event (login, logout, failed attempt), the event should be logged in the auth_events table with timestamp and details.

**Validates: Requirements 9.6**

---

## Error Handling

### Authentication Errors

| Error | HTTP Status | Message | Cause |
|-------|------------|---------|-------|
| Invalid Credentials | 401 | "Invalid email or password" | Wrong password or non-existent email |
| Account Locked | 429 | "Account locked due to failed attempts" | Too many failed login attempts |
| Weak Password | 400 | "Password must be 8+ chars with uppercase, lowercase, number" | Password doesn't meet requirements |
| Duplicate Email | 409 | "Email already registered" | Email exists in system |
| Invalid Token | 401 | "Invalid or expired token" | Token signature invalid or expired |
| Missing Token | 401 | "Authorization token required" | No token in Authorization header |
| Expired Reset Link | 400 | "Reset link expired. Request a new one" | Reset token older than 1 hour |
| Invalid Reset Token | 400 | "Invalid reset link" | Token doesn't exist or was already used |

### Validation Errors

| Field | Error | Validation Rule |
|-------|-------|-----------------|
| email | "Invalid email format" | Must match email regex |
| email | "Email is required" | Cannot be empty |
| password | "Password is required" | Cannot be empty |
| password | "Password too short" | Minimum 8 characters |
| password | "Password must contain uppercase letter" | At least one A-Z |
| password | "Password must contain lowercase letter" | At least one a-z |
| password | "Password must contain number" | At least one 0-9 |
| name | "Name is required" | Cannot be empty |
| name | "Name too long" | Maximum 100 characters |

### Order Access Errors

| Error | HTTP Status | Message | Cause |
|-------|------------|---------|-------|
| Order Not Found | 404 | "Order not found" | Order ID doesn't exist |
| Unauthorized Access | 403 | "You don't have access to this order" | Order belongs to different customer |
| Invoice Not Found | 404 | "Invoice not found" | Invoice ID doesn't exist |

---

## Testing Strategy

### Unit Testing Approach

Unit tests verify specific examples, edge cases, and error conditions:

**Authentication Tests**
- Valid registration with all fields
- Registration with duplicate email
- Registration with weak passwords (too short, missing uppercase, etc.)
- Valid login with correct credentials
- Login with wrong password
- Login with non-existent email
- Password reset with valid email
- Password reset with invalid token
- Password reset with expired token

**Customer Profile Tests**
- Get profile for authenticated customer
- Update profile with valid data
- Attempt to update profile without authentication
- Attempt to access another customer's profile

**Order Tests**
- Get orders for authenticated customer
- Get specific order details
- Attempt to access another customer's order
- Get orders when none exist
- Claim existing order with valid verification

**Invoice Tests**
- Download invoice for customer's order
- Attempt to download invoice for another customer's order
- Invoice contains all required fields

**Rate Limiting Tests**
- Allow 5 failed login attempts
- Block 6th attempt
- Unlock after 15 minutes

### Property-Based Testing Approach

Property tests verify universal properties across all inputs using randomization:

**Authentication Properties**
- Property 1: Registration Creates Account
- Property 2: Duplicate Email Prevention
- Property 3: Password Strength Validation
- Property 4: Password Hashing
- Property 6: Valid Credentials Generate Token
- Property 7: Invalid Credentials Rejected
- Property 8: Login Timestamp Recording
- Property 9: Rate Limiting on Login
- Property 11: Token Invalidation on Logout
- Property 14: Password Reset Updates Hash
- Property 15: Password Reset Invalidates Tokens
- Property 37: JWT Token Expiration
- Property 38: Token Refresh
- Property 39: Multiple Concurrent Sessions

**Order Properties**
- Property 17: Orders Sorted by Recency
- Property 21: Customer Order Isolation
- Property 22: Order Status Display
- Property 35: Order-Customer Linking

**Invoice Properties**
- Property 30: Invoice Access Control
- Property 31: Automatic Invoice Generation

**Email Notification Properties**
- Property 5: Registration Email Notification
- Property 12: Password Reset Email Sent
- Property 24: Status Change Notification

### Test Configuration

**Property-Based Testing Library**: fast-check (JavaScript)

**Test Structure**:
```javascript
// Example property test
describe('Authentication Properties', () => {
  it('Property 1: Registration Creates Account', () => {
    fc.assert(
      fc.property(
        fc.email(),
        fc.string({ minLength: 8 }).filter(s => /[A-Z]/.test(s) && /[a-z]/.test(s) && /\d/.test(s)),
        fc.string({ minLength: 1, maxLength: 100 }),
        async (email, password, name) => {
          const result = await registerCustomer(email, password, name);
          expect(result.ok).toBe(true);
          
          const customer = await getCustomerByEmail(email);
          expect(customer).toBeDefined();
          expect(customer.email).toBe(email);
          expect(customer.name).toBe(name);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

**Minimum Iterations**: 100 per property test

**Test Tags**: Each test includes a comment referencing the design property:
```javascript
// Feature: customer-auth-order-tracking, Property 1: Registration Creates Account
```

### Coverage Goals

- **Unit Tests**: 80% code coverage for critical paths
- **Property Tests**: All 40 correctness properties implemented
- **Integration Tests**: End-to-end flows (register → login → view orders → download invoice)
- **Security Tests**: Rate limiting, token expiration, access control

---

## Implementation Notes

### Phase 1: Database & Core Models
1. Create customers table with indexes
2. Create invoices, order_status, auth_events tables
3. Modify orders table to add customer_id foreign key
4. Create password reset tokens table
5. Seed initial data for testing

### Phase 2: Authentication Service
1. Implement password hashing with bcrypt
2. Implement JWT token generation and validation
3. Implement rate limiting logic
4. Implement password reset token generation
5. Add audit logging for auth events

### Phase 3: Backend API Endpoints
1. Implement /api/auth/* endpoints
2. Implement /api/customers/profile endpoints
3. Implement /api/customers/orders endpoints
4. Implement /api/customers/invoices endpoints
5. Add authentication middleware to all protected routes

### Phase 4: Email Notifications
1. Configure email service (SendGrid, Mailgun, etc.)
2. Implement registration confirmation email
3. Implement password reset email
4. Implement order status change email
5. Implement invoice generation email

### Phase 5: Frontend Components
1. Create RegisterModal and LoginModal
2. Create CustomerDashboard
3. Create OrderHistory and OrderDetails
4. Create InvoiceViewer
5. Create ForgotPasswordModal and ResetPasswordPage
6. Implement protected routes

### Phase 6: Testing & Security
1. Implement unit tests for all endpoints
2. Implement property-based tests for correctness properties
3. Security audit of authentication flow
4. Load testing for rate limiting
5. Penetration testing for access control

---

## Dependencies

### Backend
- `jsonwebtoken`: JWT token generation and validation
- `bcrypt`: Password hashing
- `express-rate-limit`: Rate limiting
- `joi` or `zod`: Input validation
- `nodemailer` or `sendgrid`: Email notifications
- `pdfkit`: PDF generation for invoices
- `better-sqlite3`: Database (already in use)

### Frontend
- `react-router-dom`: Routing (already installed)
- `axios`: HTTP client (already in use)
- `react-hook-form`: Form handling
- `zod`: Form validation
- `date-fns`: Date formatting

---

## Configuration

### Environment Variables

```env
# Authentication
JWT_SECRET=your-32-character-secret-key-here
JWT_EXPIRES_IN=24h
PASSWORD_RESET_EXPIRES_IN=1h

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_ATTEMPTS=5
ACCOUNT_LOCK_DURATION_MS=900000

# Email Service
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your-sendgrid-key
EMAIL_FROM=noreply@example.com

# Frontend
CUSTOMER_FRONTEND_URL=http://localhost:5173
```

---

## Success Metrics

1. **Security**: All authentication endpoints pass OWASP Top 10 security checks
2. **Performance**: Login completes in <200ms, order list loads in <500ms
3. **Reliability**: 99.9% uptime for authentication service
4. **Usability**: Customer can complete registration → login → view orders in <2 minutes
5. **Correctness**: All 40 correctness properties pass with 100+ iterations each
6. **Backward Compatibility**: Existing guest checkout flow unaffected
