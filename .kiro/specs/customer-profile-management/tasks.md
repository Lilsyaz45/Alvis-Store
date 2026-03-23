# Customer Profile & Account Management - Implementation Tasks

## Phase 1: Database & Backend Foundation

### Task 1.1: Database Schema Updates
- [ ] Add columns to customers table (google_id, google_email, profile_picture_url, last_login_at, password_reset_token, password_reset_expires_at, oauth_provider)
- [ ] Create password_reset_tokens table
- [ ] Create oauth_accounts table
- [ ] Create login_history table
- [ ] Add indexes for performance
- [ ] Create migration script
- [ ] Test schema

### Task 1.2: Password Reset Service
- [ ] Create password reset service
  - [ ] generateResetToken() function
  - [ ] verifyResetToken() function
  - [ ] expireResetToken() function
  - [ ] Rate limiting (5 attempts per hour)
- [ ] Add email sending for reset link
- [ ] Add token expiration cleanup
- [ ] Test all functions

### Task 1.3: Google OAuth Service
- [ ] Create Google OAuth service
  - [ ] verifyGoogleToken() function
  - [ ] exchangeCodeForToken() function
  - [ ] fetchGoogleUserInfo() function
  - [ ] storeOAuthToken() function
- [ ] Handle token refresh
- [ ] Store tokens securely
- [ ] Test OAuth flow

### Task 1.4: Profile Management Routes
- [ ] PATCH /api/customers/profile - Update profile
  - [ ] Validate input
  - [ ] Verify password
  - [ ] Update database
  - [ ] Return updated customer
- [ ] POST /api/customers/change-password - Change password
  - [ ] Verify current password
  - [ ] Validate new password
  - [ ] Hash new password
  - [ ] Update database
  - [ ] Send confirmation email
- [ ] POST /api/customers/forgot-password - Request reset
  - [ ] Validate email
  - [ ] Generate reset token
  - [ ] Send email
  - [ ] Return success
- [ ] POST /api/customers/reset-password - Reset password
  - [ ] Verify token
  - [ ] Validate new password
  - [ ] Hash password
  - [ ] Update database
  - [ ] Mark token as used

### Task 1.5: Order History Routes
- [ ] GET /api/customers/orders - List orders
  - [ ] Authenticate user
  - [ ] Fetch orders from database
  - [ ] Paginate results
  - [ ] Filter by status
  - [ ] Return orders
- [ ] GET /api/customers/orders/:orderId - Get order details
  - [ ] Authenticate user
  - [ ] Verify order belongs to user
  - [ ] Fetch order details
  - [ ] Return order

### Task 1.6: Google OAuth Routes
- [ ] POST /api/auth/google - Google callback
  - [ ] Verify token
  - [ ] Fetch user info
  - [ ] Check if email exists
  - [ ] Create or link account
  - [ ] Generate JWT
  - [ ] Return token
- [ ] POST /api/customers/link-google - Link account
  - [ ] Authenticate user
  - [ ] Verify Google token
  - [ ] Store OAuth account
  - [ ] Return success
- [ ] DELETE /api/customers/unlink-google - Unlink account
  - [ ] Authenticate user
  - [ ] Verify password
  - [ ] Delete OAuth account
  - [ ] Return success

## Phase 2: Frontend Context & State Management

### Task 2.1: Extend Auth Context
- [ ] Add profile data to context
- [ ] Add updateProfile() function
- [ ] Add changePassword() function
- [ ] Add linkGoogleAccount() function
- [ ] Add unlinkGoogleAccount() function
- [ ] Add logout from all devices
- [ ] Test all functions

### Task 2.2: Create Order Context
- [ ] Create OrderContext
  - [ ] orders state
  - [ ] loading state
  - [ ] fetchOrders() function
  - [ ] getOrderById() function
  - [ ] filterOrders() function
- [ ] Add OrderProvider to main.jsx
- [ ] Test context

## Phase 3: Profile UI Components

### Task 3.1: Profile Page
- [ ] Create ProfilePage component
  - [ ] Display customer info
  - [ ] Edit button
  - [ ] Change password button
  - [ ] Linked accounts section
  - [ ] Order history section
  - [ ] Logout button
- [ ] Add navigation
- [ ] Add loading states
- [ ] Add error handling

### Task 3.2: Edit Profile Modal
- [ ] Create EditProfileModal component
  - [ ] Name input
  - [ ] Phone input
  - [ ] Address textarea
  - [ ] Current password input
  - [ ] Save/Cancel buttons
- [ ] Form validation
- [ ] API integration
- [ ] Success/error messages

### Task 3.3: Change Password Modal
- [ ] Create ChangePasswordModal component
  - [ ] Current password input
  - [ ] New password input
  - [ ] Confirm password input
  - [ ] Password strength indicator
  - [ ] Save/Cancel buttons
- [ ] Form validation
- [ ] Password strength calculation
- [ ] API integration

### Task 3.4: Forgot Password Page
- [ ] Create ForgotPasswordPage component
  - [ ] Email input
  - [ ] Submit button
  - [ ] Success message
  - [ ] Back to login link
- [ ] Form validation
- [ ] API integration
- [ ] Error handling

### Task 3.5: Reset Password Page
- [ ] Create ResetPasswordPage component
  - [ ] New password input
  - [ ] Confirm password input
  - [ ] Password strength indicator
  - [ ] Submit button
- [ ] Verify token from URL
- [ ] Form validation
- [ ] API integration
- [ ] Redirect to login on success

### Task 3.6: Order History Page
- [ ] Create OrderHistoryPage component
  - [ ] Orders table/list
  - [ ] Order ID, Date, Total, Status
  - [ ] Filter by date range
  - [ ] Search by order ID
  - [ ] Click to view details
  - [ ] Download invoice button
- [ ] Pagination
- [ ] Loading states
- [ ] Empty state

### Task 3.7: Order Details Modal
- [ ] Create OrderDetailsModal component
  - [ ] Order ID
  - [ ] Order date
  - [ ] Items list
  - [ ] Delivery address
  - [ ] Total amount
  - [ ] Payment status
  - [ ] Download invoice button
- [ ] API integration
- [ ] Invoice generation

### Task 3.8: Google Login Button
- [ ] Create GoogleLoginButton component
  - [ ] Google logo
  - [ ] "Sign in with Google" text
  - [ ] Click handler
- [ ] OAuth flow integration
- [ ] Error handling

### Task 3.9: Linked Accounts Section
- [ ] Create LinkedAccountsSection component
  - [ ] Show linked accounts
  - [ ] Link/Unlink buttons
  - [ ] Account email display
- [ ] Link Google account flow
- [ ] Unlink with password verification
- [ ] Success/error messages

## Phase 4: Integration & Flow

### Task 4.1: Profile Page Integration
- [ ] Add ProfilePage route
- [ ] Add navigation to profile
- [ ] Integrate all profile components
- [ ] Add loading states
- [ ] Add error handling
- [ ] Test complete flow

### Task 4.2: Authentication Integration
- [ ] Update LoginModal with Google button
- [ ] Update RegisterModal with Google option
- [ ] Handle Google OAuth callback
- [ ] Auto-create account for new Google users
- [ ] Link Google to existing accounts
- [ ] Test OAuth flow

### Task 4.3: Navigation Updates
- [ ] Add profile link to NavBar
- [ ] Add logout button
- [ ] Show user name in NavBar
- [ ] Add dropdown menu
- [ ] Mobile responsive

### Task 4.4: Error Handling
- [ ] Network errors
- [ ] Validation errors
- [ ] Authentication errors
- [ ] Token expiration
- [ ] User-friendly messages

## Phase 5: Email & Notifications

### Task 5.1: Email Templates
- [ ] Password reset email template
- [ ] Password changed confirmation email
- [ ] Account linked notification
- [ ] Suspicious activity alert
- [ ] Test email sending

### Task 5.2: Email Service Integration
- [ ] Configure email service
- [ ] Send password reset email
- [ ] Send confirmation emails
- [ ] Send alerts
- [ ] Test all emails

## Phase 6: Testing & Polish

### Task 6.1: Testing
- [ ] Test profile view
- [ ] Test profile edit
- [ ] Test password change
- [ ] Test forgot password
- [ ] Test reset password
- [ ] Test order history
- [ ] Test Google OAuth
- [ ] Test link/unlink Google
- [ ] Test error scenarios
- [ ] Test validation

### Task 6.2: Polish & UX
- [ ] Loading states
- [ ] Success/error messages
- [ ] Smooth transitions
- [ ] Keyboard navigation
- [ ] Focus management
- [ ] Accessibility labels
- [ ] Mobile responsiveness
- [ ] Empty states

### Task 6.3: Documentation
- [ ] Update README
- [ ] Document API endpoints
- [ ] Document environment variables
- [ ] Create user guide
- [ ] Add inline code comments

## Implementation Order

1. **Phase 1** (Backend Foundation) - Database and API
2. **Phase 2** (Context Setup) - State management
3. **Phase 3** (Profile UI) - All components
4. **Phase 4** (Integration) - Connect everything
5. **Phase 5** (Email) - Notifications
6. **Phase 6** (Testing) - Test and polish

## Estimated Timeline
- Phase 1: 3-4 hours
- Phase 2: 1 hour
- Phase 3: 4-5 hours
- Phase 4: 2-3 hours
- Phase 5: 1-2 hours
- Phase 6: 2-3 hours

**Total: 13-18 hours**

## Success Criteria
- [ ] Customers can view profile
- [ ] Customers can edit profile
- [ ] Customers can change password
- [ ] Customers can reset forgotten password
- [ ] Customers can view order history
- [ ] Customers can view order details
- [ ] Google OAuth login works
- [ ] Customers can link/unlink Google
- [ ] All passwords are hashed
- [ ] Email notifications sent
- [ ] No console errors
- [ ] All validation works
- [ ] Error messages are clear
- [ ] Mobile responsive
- [ ] Accessible (WCAG)
