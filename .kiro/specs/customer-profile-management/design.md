# Customer Profile & Account Management - Design

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
├─────────────────────────────────────────────────────────┤
│  ProfilePage  │  EditProfile  │  ChangePassword         │
│  OrderHistory │  ForgotPassword │ GoogleLogin           │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼──────────┐    ┌────────▼──────────┐
│  REST API        │    │  Google OAuth     │
│  (Node.js)       │    │  (OAuth 2.0)      │
└───────┬──────────┘    └────────┬──────────┘
        │                        │
┌───────▼────────────────────────▼──────────┐
│         Database (SQLite)                  │
│  - customers (extended)                   │
│  - password_resets                        │
│  - oauth_accounts                         │
│  - login_history                          │
└──────────────────────────────────────────┘
```

## Database Schema

### Customers Table (Extended)
```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  profile_picture_url VARCHAR(500),
  google_id VARCHAR(255) UNIQUE,
  google_email VARCHAR(255),
  oauth_provider VARCHAR(50),
  last_login_at TIMESTAMP,
  password_reset_token VARCHAR(255),
  password_reset_expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Password Reset Tokens Table
```sql
CREATE TABLE password_reset_tokens (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
```

### OAuth Accounts Table
```sql
CREATE TABLE oauth_accounts (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  provider VARCHAR(50) NOT NULL,
  provider_id VARCHAR(255) NOT NULL,
  provider_email VARCHAR(255),
  profile_picture_url VARCHAR(500),
  access_token VARCHAR(500),
  refresh_token VARCHAR(500),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  UNIQUE(provider, provider_id)
);
```

### Login History Table
```sql
CREATE TABLE login_history (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  provider VARCHAR(50),
  ip_address VARCHAR(45),
  user_agent TEXT,
  success BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
```

## API Endpoints

### Profile Management
```
GET /api/customers/profile
  Headers: Authorization: Bearer <token>
  Response: { ok: true, customer: {...} }

PATCH /api/customers/profile
  Headers: Authorization: Bearer <token>
  Body: { name, phone, address, currentPassword }
  Response: { ok: true, customer: {...} }

POST /api/customers/change-password
  Headers: Authorization: Bearer <token>
  Body: { currentPassword, newPassword, confirmPassword }
  Response: { ok: true, message: "Password changed" }
```

### Password Reset
```
POST /api/customers/forgot-password
  Body: { email }
  Response: { ok: true, message: "Reset link sent" }

POST /api/customers/reset-password
  Body: { token, newPassword, confirmPassword }
  Response: { ok: true, message: "Password reset" }

GET /api/customers/reset-password/:token
  Response: { ok: true, valid: true/false }
```

### Order History
```
GET /api/customers/orders
  Headers: Authorization: Bearer <token>
  Query: ?page=1&limit=10&status=completed
  Response: { ok: true, orders: [...], total: 50 }

GET /api/customers/orders/:orderId
  Headers: Authorization: Bearer <token>
  Response: { ok: true, order: {...} }
```

### Google OAuth
```
POST /api/auth/google
  Body: { token }
  Response: { ok: true, token: "jwt_token", customer: {...} }

POST /api/customers/link-google
  Headers: Authorization: Bearer <token>
  Body: { googleToken }
  Response: { ok: true, message: "Google account linked" }

DELETE /api/customers/unlink-google
  Headers: Authorization: Bearer <token>
  Body: { password }
  Response: { ok: true, message: "Google account unlinked" }
```

## Frontend Components

### ProfilePage
- Display customer info
- Edit button
- Change password button
- Linked accounts section
- Order history section
- Logout button

### EditProfileModal
- Name input
- Phone input
- Address textarea
- Current password (for verification)
- Save/Cancel buttons
- Validation messages

### ChangePasswordModal
- Current password input
- New password input
- Confirm password input
- Password strength indicator
- Save/Cancel buttons

### ForgotPasswordPage
- Email input
- Submit button
- Success message
- Back to login link

### ResetPasswordPage
- New password input
- Confirm password input
- Password strength indicator
- Submit button
- Error handling

### OrderHistoryPage
- Orders table/list
- Order ID, Date, Total, Status
- Filter by date range
- Search by order ID
- Click to view details
- Download invoice button

### OrderDetailsModal
- Order ID
- Order date
- Items list
- Delivery address
- Total amount
- Payment status
- Download invoice button

### GoogleLoginButton
- Google logo
- "Sign in with Google" text
- Click handler for OAuth flow

### LinkedAccountsSection
- Show linked accounts
- Link/Unlink buttons
- Account email display

## Security Design

### Password Security
- Bcrypt hashing with 10 salt rounds
- Minimum 8 characters
- Must contain: uppercase, lowercase, number
- Never store plain text passwords
- Password reset tokens expire after 24 hours

### OAuth Security
- Use authorization code flow
- Store tokens securely
- Refresh tokens before expiration
- Validate token signature
- HTTPS only

### Session Security
- JWT tokens with 24-hour expiration
- Refresh token rotation
- Session timeout after 30 minutes inactivity
- Logout from all devices option
- CSRF protection

### Data Protection
- Hash sensitive data
- Encrypt OAuth tokens
- Rate limit password reset (5 per hour)
- Log all login attempts
- Alert on suspicious activity

## User Flows

### Edit Profile Flow
1. User clicks "Edit Profile"
2. EditProfileModal opens with current data
3. User modifies fields
4. User enters current password for verification
5. Click "Save"
6. Validate all fields
7. Verify password
8. Update database
9. Show success message
10. Close modal

### Change Password Flow
1. User clicks "Change Password"
2. ChangePasswordModal opens
3. User enters current password
4. User enters new password
5. Password strength indicator shows
6. User confirms new password
7. Click "Save"
8. Validate passwords
9. Verify current password
10. Hash new password
11. Update database
12. Send confirmation email
13. Logout user
14. Redirect to login

### Forgot Password Flow
1. User clicks "Forgot Password" on login
2. ForgotPasswordPage opens
3. User enters email
4. Click "Send Reset Link"
5. Generate reset token (24-hour expiration)
6. Send email with reset link
7. Show success message
8. User clicks link in email
9. ResetPasswordPage opens
10. User enters new password
11. Click "Reset Password"
12. Validate token
13. Hash new password
14. Update database
15. Mark token as used
16. Redirect to login
17. Show success message

### Google OAuth Flow
1. User clicks "Sign in with Google"
2. Redirect to Google OAuth consent screen
3. User grants permissions
4. Google redirects to callback URL with code
5. Exchange code for access token
6. Fetch user info from Google
7. Check if email exists in database
8. If exists: Link Google account
9. If new: Create account with Google info
10. Generate JWT token
11. Redirect to dashboard
12. Auto-login user

### View Order History Flow
1. User clicks "My Orders"
2. OrderHistoryPage loads
3. Fetch orders from API
4. Display orders in table
5. User can filter by date
6. User can search by order ID
7. User clicks order
8. OrderDetailsModal opens
9. Show order details
10. Option to download invoice

## Validation Rules

### Profile Validation
- Name: 1-100 characters, no special chars
- Phone: 7-20 digits
- Address: 1-500 characters
- Email: Valid email format (read-only)

### Password Validation
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- Optional: special characters recommended

### Email Validation
- Valid email format
- Unique in database
- Cannot be changed after creation

## Error Handling

### Common Errors
- Invalid token (expired/invalid)
- Email not found
- Password incorrect
- Email already exists
- Weak password
- Validation failed
- Server error

### User Feedback
- Clear error messages
- Inline validation
- Toast notifications
- Error boundaries
- Fallback UI

## Performance Considerations
- Cache profile data in context
- Lazy load order history
- Paginate orders (10 per page)
- Debounce search input
- Optimize images
- Minimize API calls

## Accessibility
- ARIA labels
- Keyboard navigation
- Focus management
- Color contrast
- Form labels
- Error announcements
