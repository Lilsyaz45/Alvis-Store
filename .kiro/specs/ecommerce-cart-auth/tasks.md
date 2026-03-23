# Implementation Tasks

## Phase 1: Database & Backend Foundation

### Task 1.1: Database Schema Setup
- [x] Create customers table with all required fields
- [x] Modify orders table (remove UNIQUE constraint on order_id)
- [x] Create auth_events table for logging
- [x] Add indexes for performance
- [x] Create migration script
- [x] Test database schema

### Task 1.2: Authentication Service
- [x] Create customer-auth.js service
  - [x] hashPassword() function
  - [x] verifyPassword() function
  - [x] generateToken() function
  - [x] verifyToken() function
- [x] Add rate limiting helpers
- [x] Add auth event logging
- [x] Test all auth functions

### Task 1.3: Authentication Routes
- [x] POST /api/customer/auth/register
  - [x] Validation schema
  - [x] Check email uniqueness
  - [x] Hash password
  - [x] Create customer record
  - [x] Log auth event
- [x] POST /api/customer/auth/login
  - [x] Validation schema
  - [x] Rate limiting
  - [x] Verify credentials
  - [x] Generate JWT token
  - [x] Update last_login
  - [x] Log auth event
- [x] POST /api/customer/auth/logout
  - [x] Verify token
  - [x] Log auth event
- [x] GET /api/customers/profile
  - [x] Authenticate middleware
  - [x] Return customer data (exclude password_hash)

### Task 1.4: Order Routes Enhancement
- [x] Update POST /api/orders to support multi-item
- [x] Fix order_id generation (add random suffix)
- [x] Add customer_id to orders
- [x] Improve error handling for PayWay
- [x] Test multi-item order creation

## Phase 2: Frontend Context & State Management

### Task 2.1: Auth Context
- [x] Create AuthContext.jsx
  - [x] customer state
  - [x] isAuthenticated computed
  - [x] loading state
  - [x] login() function
  - [x] logout() function
  - [x] fetchProfile() function
- [x] Add AuthProvider to main.jsx
- [x] Store JWT in localStorage
- [x] Auto-fetch profile on mount

### Task 2.2: Cart Context
- [x] Create CartContext.jsx
  - [x] cart state (array)
  - [x] addToCart() function
  - [x] removeFromCart() function
  - [x] updateQuantity() function
  - [x] clearCart() function
  - [x] getTotalItems() function
  - [x] getTotalPrice() function
- [x] Add CartProvider to main.jsx
- [x] Persist cart to localStorage
- [x] Load cart from localStorage on mount

## Phase 3: Authentication UI Components

### Task 3.1: Login Modal
- [x] Create LoginModal.jsx
  - [x] Email input
  - [x] Password input
  - [x] Remember me checkbox
  - [x] Submit button
  - [x] Switch to register link
  - [x] Error display
- [x] Form validation
- [x] API integration
- [x] Loading states
- [x] Success/error handling

### Task 3.2: Register Modal
- [x] Create RegisterModal.jsx
  - [x] Name input
  - [x] Email input
  - [x] Phone input
  - [x] Address textarea
  - [x] Password input with strength indicator
  - [x] Confirm password input
  - [x] Submit button
  - [x] Switch to login link
  - [x] Error display
- [x] Form validation
- [x] Password strength indicator
- [x] API integration
- [x] Auto-login after registration

### Task 3.3: NavBar Updates
- [x] Add cart icon with count badge
- [x] Add login/signup button (when not authenticated)
- [x] Add user menu (when authenticated)
  - [x] Show customer name
  - [x] Logout button
- [x] Handle cart click
- [x] Handle login click

## Phase 4: Shopping Cart UI Components

### Task 4.1: Add to Cart Button
- [x] Update CollectionGrid.jsx
  - [x] Add "Add to Cart" button to each product
  - [x] Handle button click
- [x] Create AddToCartModal.jsx
  - [x] Size selector
  - [x] Quantity input
  - [x] Stock display
  - [x] Add to cart button
  - [x] Close button
- [x] Stock validation
- [x] Success feedback

### Task 4.2: Cart Modal
- [x] Create Cart.jsx
  - [x] Empty cart state
  - [x] Cart items list
  - [x] Product image
  - [x] Product details (name, color, size)
  - [x] Quantity controls (+/-)
  - [x] Remove button
  - [x] Subtotal per item
  - [x] Cart total
  - [x] Proceed to checkout button
  - [x] Continue shopping button
- [x] Real-time total updates
- [x] Stock validation on quantity change

### Task 4.3: Cart Checkout Modal
- [x] Create CartCheckoutModal.jsx
  - [x] Delivery information section
    - [x] Pre-filled from customer profile
    - [x] Edit button
    - [x] Editable form (name, email, phone, address)
    - [x] Save changes button
  - [x] Order items summary
    - [x] List all items
    - [x] Show quantities and prices
  - [x] Total amount display
  - [x] Confirm & Pay button
  - [x] Cancel button
- [x] Form validation
- [x] API integration

## Phase 5: Integration & Flow

### Task 5.1: Cart to Checkout Flow
- [x] Update App.jsx
  - [x] Add cart state
  - [x] Add auth state
  - [x] Handle "Add to Cart" clicks
  - [x] Handle cart icon click
  - [x] Handle checkout click
    - [x] Check authentication
    - [x] Show login if not authenticated
    - [x] Show checkout modal if authenticated
  - [x] Handle order confirmation
    - [x] Create order with all items
    - [x] Clear cart on success
    - [x] Show payment modal
- [x] Test complete flow

### Task 5.2: Authentication Integration
- [x] Login redirects to cart after success
- [x] Register redirects to cart after success
- [x] Logout clears sensitive data
- [x] Token refresh on API calls
- [x] Handle expired tokens

### Task 5.3: Error Handling
- [x] Network errors
- [x] Validation errors
- [x] Authentication errors
- [x] Stock errors
- [x] Payment errors
- [x] User-friendly error messages

## Phase 6: Testing & Polish

### Task 6.1: Testing
- [x] Test registration flow
- [x] Test login flow
- [x] Test logout flow
- [x] Test add to cart
- [x] Test cart modifications
- [x] Test checkout with authentication
- [x] Test multi-item order creation
- [x] Test stock validation
- [x] Test payment flow
- [x] Test cart persistence
- [x] Test error scenarios

### Task 6.2: Polish & UX
- [x] Loading states for all async operations
- [x] Success/error toast notifications
- [x] Smooth transitions
- [x] Keyboard navigation
- [x] Focus management
- [x] Accessibility labels
- [x] Mobile responsiveness
- [x] Empty states
- [x] Confirmation dialogs

### Task 6.3: Documentation
- [x] Update README with new features
- [x] Document API endpoints
- [x] Document environment variables
- [x] Create user guide
- [x] Add inline code comments

## Implementation Order

1. **Phase 1** (Backend Foundation) - Build solid backend first
2. **Phase 2** (Context Setup) - Set up state management
3. **Phase 3** (Auth UI) - Build authentication flows
4. **Phase 4** (Cart UI) - Build shopping cart
5. **Phase 5** (Integration) - Connect everything together
6. **Phase 6** (Testing) - Test and polish

## Estimated Timeline
- Phase 1: 2-3 hours
- Phase 2: 1 hour
- Phase 3: 2 hours
- Phase 4: 2-3 hours
- Phase 5: 1-2 hours
- Phase 6: 2 hours

**Total: 10-13 hours**

## Success Criteria
- [ ] Customer can register and login
- [ ] Customer can add multiple items to cart
- [ ] Cart persists across sessions
- [ ] Customer can modify cart items
- [ ] Customer can checkout with all cart items
- [ ] Customer can edit delivery info at checkout
- [ ] Order is created with all items
- [ ] Stock is properly deducted
- [ ] Payment flow works correctly
- [ ] Invoice is generated
- [ ] No console errors
- [ ] All validation works
- [ ] Error messages are clear
