# Customer Profile & Account Management - Requirements

## Overview
Professional customer account management system with profile editing, password management, order history, and Google OAuth integration for seamless authentication.

## Business Goals
1. Allow customers to manage their personal information
2. Provide secure password management
3. Enable customers to view order history
4. Implement social login (Google) for better UX
5. Support password recovery via email
6. Build trust through professional account features

## User Stories

### US1: View Profile Information
**As a** logged-in customer
**I want to** view my profile information
**So that** I can see my current account details

**Acceptance Criteria:**
- Display customer name, email, phone, address
- Show account creation date
- Show last login date
- Display profile picture (if available)
- Show account status (active/inactive)

### US2: Edit Profile Information
**As a** logged-in customer
**I want to** edit my profile information
**So that** I can keep my details up to date

**Acceptance Criteria:**
- Edit name, phone, address
- Email cannot be changed (for security)
- Validate all fields before saving
- Show success/error messages
- Confirm changes with password verification
- Update reflected immediately

### US3: Change Password
**As a** logged-in customer
**I want to** change my password
**So that** I can keep my account secure

**Acceptance Criteria:**
- Require current password verification
- New password must meet strength requirements
- Confirm new password field
- Show password strength indicator
- Logout after successful password change
- Send confirmation email

### US4: Forgot Password
**As a** customer who forgot my password
**I want to** reset my password
**So that** I can regain access to my account

**Acceptance Criteria:**
- Enter email address
- Receive password reset link via email
- Link expires after 24 hours
- Reset form with new password
- Password strength validation
- Redirect to login after reset
- Show success message

### US5: View Order History
**As a** logged-in customer
**I want to** view my past orders
**So that** I can track my purchases

**Acceptance Criteria:**
- Display all orders with order ID, date, total
- Show order status (pending, completed, cancelled)
- Show items in each order
- Filter by date range
- Search by order ID
- Click to view order details
- Download invoice option

### US6: Google OAuth Login
**As a** new or returning customer
**I want to** login with my Google account
**So that** I don't need to remember another password

**Acceptance Criteria:**
- Google login button on login page
- Redirect to Google OAuth consent screen
- Auto-create account if first time
- Link to existing account if email matches
- Retrieve name, email, profile picture from Google
- Store OAuth token securely
- Allow logout and re-login

### US7: Link/Unlink Google Account
**As a** logged-in customer
**I want to** link or unlink my Google account
**So that** I can manage my authentication methods

**Acceptance Criteria:**
- Show linked accounts in profile
- Option to link Google account
- Option to unlink Google account
- Require password confirmation to unlink
- Prevent unlinking if no password set
- Show linked account email

### US8: Account Security
**As a** customer
**I want to** have a secure account
**So that** my personal information is protected

**Acceptance Criteria:**
- All passwords hashed with bcrypt
- OAuth tokens stored securely
- Session timeout after 30 minutes of inactivity
- Logout from all devices option
- Login activity log
- Suspicious activity alerts

## Technical Requirements

### Database
- Extend customers table with:
  - `google_id` - Google OAuth ID
  - `google_email` - Google email
  - `profile_picture_url` - Profile picture
  - `last_login_at` - Last login timestamp
  - `password_reset_token` - For forgot password
  - `password_reset_expires_at` - Token expiration
  - `oauth_provider` - Provider type (google, etc)

### API Endpoints
- `GET /api/customers/profile` - Get profile (protected)
- `PATCH /api/customers/profile` - Update profile (protected)
- `POST /api/customers/change-password` - Change password (protected)
- `POST /api/customers/forgot-password` - Request password reset
- `POST /api/customers/reset-password` - Reset password with token
- `GET /api/customers/orders` - Get order history (protected)
- `GET /api/customers/orders/:orderId` - Get order details (protected)
- `POST /api/auth/google` - Google OAuth callback
- `POST /api/customers/link-google` - Link Google account (protected)
- `DELETE /api/customers/unlink-google` - Unlink Google account (protected)

### Frontend Components
- ProfilePage - Main profile view
- EditProfileModal - Edit personal info
- ChangePasswordModal - Change password
- ForgotPasswordPage - Password reset request
- ResetPasswordPage - Password reset form
- OrderHistoryPage - View past orders
- OrderDetailsModal - View order details
- GoogleLoginButton - Google OAuth button
- LinkedAccountsSection - Manage linked accounts

### Security Measures
- Password hashing with bcrypt (10 salt rounds)
- JWT tokens with 24-hour expiration
- Password reset tokens with 24-hour expiration
- HTTPS only for OAuth
- CSRF protection
- Rate limiting on password reset
- Email verification for password reset
- Session management

### Email Templates
- Password reset email
- Password changed confirmation
- Account linked notification
- Suspicious activity alert

## Success Criteria
- [ ] Customers can view profile information
- [ ] Customers can edit profile (except email)
- [ ] Customers can change password securely
- [ ] Customers can reset forgotten password
- [ ] Customers can view order history
- [ ] Customers can view order details
- [ ] Google OAuth login works
- [ ] Customers can link/unlink Google account
- [ ] All passwords are hashed
- [ ] Email notifications sent
- [ ] No console errors
- [ ] All validation works
- [ ] Error messages are clear
- [ ] Mobile responsive
- [ ] Accessible (WCAG)

## Constraints
- Password must be 8+ characters with mixed case and numbers
- Email cannot be changed after account creation
- Google OAuth requires valid credentials
- Password reset link expires after 24 hours
- Maximum 5 password reset attempts per hour
- Session timeout after 30 minutes inactivity

## Dependencies
- Email service (Telegram or SMTP)
- Google OAuth credentials
- JWT library
- bcrypt library
- Email template engine
