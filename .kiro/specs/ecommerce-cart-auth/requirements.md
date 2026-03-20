# E-Commerce Cart & Authentication System

## Overview
Build a professional shopping cart and customer authentication system for the ALVIS Studio e-commerce platform. The system must integrate seamlessly with the existing "Buy Now" flow and provide a complete checkout experience.

## Business Goals
1. Enable customers to purchase multiple items in a single transaction
2. Provide secure customer accounts for order tracking and faster checkout
3. Maintain delivery information for repeat purchases
4. Reduce cart abandonment with streamlined checkout flow
5. Ensure data integrity and prevent overselling

## User Stories

### Shopping Cart
**UC-1: Add to Cart**
- As a customer, I want to add items to my cart without checking out immediately
- So that I can continue shopping and purchase multiple items together
- Acceptance Criteria:
  - Cart icon shows item count badge
  - Items persist across page refreshes
  - Stock validation prevents adding unavailable items
  - Clear feedback when items are added successfully

**UC-2: View Cart**
- As a customer, I want to view all items in my cart
- So that I can review my selections before checkout
- Acceptance Criteria:
  - Display product name, color, size, quantity, and price
  - Show product images
  - Display subtotal for each item
  - Show cart total
  - Empty cart shows helpful message

**UC-3: Modify Cart**
- As a customer, I want to update quantities or remove items
- So that I can adjust my order before checkout
- Acceptance Criteria:
  - Increase/decrease quantity with +/- buttons
  - Remove individual items
  - Real-time total updates
  - Stock validation on quantity changes
  - Cannot set quantity below 1

**UC-4: Cart Checkout**
- As a customer, I want to checkout with all cart items
- So that I can complete my purchase efficiently
- Acceptance Criteria:
  - Must be logged in to checkout
  - Shows order summary with all items
  - Displays delivery information (editable)
  - Confirms total amount
  - Creates single order for all items
  - Clears cart after successful order

### Customer Authentication

**UC-5: Register Account**
- As a new customer, I want to create an account
- So that I can save my information and track orders
- Acceptance Criteria:
  - Required fields: name, email, phone, address, password
  - Email must be unique
  - Password strength validation (8+ chars, uppercase, lowercase, number)
  - Password confirmation must match
  - Phone validation (8-20 characters)
  - Address validation (required, max 500 chars)
  - Auto-login after successful registration

**UC-6: Login**
- As a returning customer, I want to log into my account
- So that I can access my saved information
- Acceptance Criteria:
  - Login with email and password
  - Rate limiting (5 attempts per 15 minutes)
  - Account lockout after failed attempts
  - Remember me option
  - Clear error messages
  - Redirect to cart after login

**UC-7: Logout**
- As a logged-in customer, I want to log out
- So that I can secure my account on shared devices
- Acceptance Criteria:
  - Clear session token
  - Clear remembered credentials
  - Redirect to home page
  - Show logout confirmation

**UC-8: Edit Delivery Info**
- As a customer, I want to edit my delivery information during checkout
- So that I can ship to different addresses without updating my profile
- Acceptance Criteria:
  - Pre-filled with profile information
  - All fields editable
  - Validation on save
  - Does not update profile permanently
  - Used for current order only

## Technical Requirements

### Frontend
- React with hooks (useState, useEffect, useContext)
- Context API for global state (cart, auth)
- LocalStorage for cart persistence
- Session management with JWT tokens
- Real-time stock validation
- Responsive design
- Accessibility compliant forms

### Backend
- RESTful API endpoints
- JWT authentication
- Bcrypt password hashing
- Joi validation schemas
- Database transactions for orders
- Stock management with race condition handling
- Rate limiting on auth endpoints
- Secure password reset flow

### Database
- Customer table (id, email, password_hash, name, phone, address, timestamps)
- Orders table (support multiple items per order_id)
- Auth events logging
- Password reset tokens

### Security
- HTTPS only
- JWT with expiration
- Password hashing with salt
- Rate limiting
- SQL injection prevention
- XSS protection
- CSRF tokens for sensitive operations

## Data Flow

### Cart Flow
```
1. Browse Products → Add to Cart
2. Cart stores in LocalStorage + Context
3. View Cart → Modify items
4. Proceed to Checkout → Check authentication
5. If not logged in → Show login/register
6. If logged in → Show order confirmation
7. Edit delivery info if needed
8. Confirm order → Create order (all items)
9. Show payment modal → Process payment
10. Clear cart → Show invoice
```

### Authentication Flow
```
1. Click Login/Register
2. Enter credentials
3. Backend validates → Generate JWT
4. Store token in localStorage
5. Fetch customer profile
6. Update auth context
7. Redirect to cart/checkout
```

## Constraints
- Minimum order amount: $1.00 (PayWay requirement)
- Maximum cart items: 50
- Session timeout: 24 hours
- Password reset link valid: 1 hour
- Cart persists: 30 days

## Success Metrics
- Cart abandonment rate < 30%
- Checkout completion time < 2 minutes
- Authentication success rate > 95%
- Zero overselling incidents
- Page load time < 2 seconds

## Out of Scope (Future Phases)
- Guest checkout
- Social login (Google, Facebook)
- Wishlist functionality
- Order history page
- Password change in profile
- Email verification
- Two-factor authentication
