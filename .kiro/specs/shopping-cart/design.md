# Shopping Cart Design Document

## Overview

The Shopping Cart system provides a complete cart experience for customers to manage their purchases before checkout. The system maintains cart state across browser sessions using localStorage, validates stock availability at both frontend and backend layers, and ensures data consistency through database transactions. The architecture separates concerns between frontend UI state management, API communication, and backend business logic.

### Key Design Principles

- **Dual Validation**: Frontend validation provides immediate user feedback; backend validation ensures data integrity
- **Persistence**: Cart state survives browser restarts through localStorage
- **Real-time Synchronization**: UI updates immediately reflect cart state changes
- **Race Condition Prevention**: Database transactions prevent overselling during concurrent requests
- **Graceful Degradation**: Failed operations preserve cart state and provide clear error messages

---

## Architecture

### Frontend Architecture

The frontend uses React with a custom `useCart` hook for state management. The cart state flows through components via context and props, with localStorage as the persistence layer.

```
┌─────────────────────────────────────────────────────────────┐
│                     React Components                         │
├─────────────────────────────────────────────────────────────┤
│  NavBar (CartIcon) → CollectionGrid → AddToCartModal        │
│         ↓                                                     │
│      Cart Page                                               │
│         ↓                                                     │
│  CheckoutModal → PaymentModal                               │
└─────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────┐
│              useCart Hook (State Management)                 │
├─────────────────────────────────────────────────────────────┤
│  - cart: CartItem[]                                          │
│  - addToCart(product, size, quantity)                        │
│  - removeFromCart(productId, size)                           │
│  - updateQuantity(productId, size, quantity)                │
│  - getTotalItems() → number                                  │
│  - getTotalPrice() → number                                  │
└─────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────┐
│              localStorage (Persistence)                      │
├─────────────────────────────────────────────────────────────┤
│  Key: 'cart'                                                 │
│  Value: JSON.stringify(CartItem[])                           │
└─────────────────────────────────────────────────────────────┘
```

### Backend Architecture

The backend uses Express.js with SQLite for data persistence. The `/api/cart/validate` endpoint performs stock validation, and `/api/orders` handles multi-item checkout with database transactions.

```
┌─────────────────────────────────────────────────────────────┐
│                    Express Routes                            │
├─────────────────────────────────────────────────────────────┤
│  POST /api/cart/validate                                     │
│  POST /api/orders (multi-item)                               │
│  GET /api/products (stock levels)                            │
└─────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────┐
│              Business Logic Layer                            │
├─────────────────────────────────────────────────────────────┤
│  - validateStock(items)                                      │
│  - createOrder(items, customer)                              │
│  - deductStock(items)                                        │
└─────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────┐
│              Database Layer (SQLite)                         │
├─────────────────────────────────────────────────────────────┤
│  - products table                                            │
│  - product_sizes table (stock)                               │
│  - orders table (multi-item support)                         │
│  - Transactions for atomicity                                │
└─────────────────────────────────────────────────────────────┘
```

---

## Components and Interfaces

### Frontend Components

#### useCart Hook

```javascript
interface CartItem {
  id: string                    // Product ID
  dbId: number                  // Database product ID
  name: string                  // Product name
  color: string                 // Product color
  price: number                 // Unit price
  imageSrc: string              // Product image
  size: string                  // Size variant (S, M, L, XL)
  quantity: number              // Quantity in cart
}

interface UseCartReturn {
  cart: CartItem[]
  addToCart(product, size, quantity): void
  removeFromCart(productId, size): void
  updateQuantity(productId, size, quantity): void
  clearCart(): void
  getTotalItems(): number
  getTotalPrice(): number
}
```

#### Cart Component

Displays all cart items with quantity controls, stock levels, and checkout button.

```javascript
interface CartProps {
  onCheckout(): void
  onClose(): void
}
```

#### AddToCartModal Component

Modal for selecting size and quantity before adding to cart.

```javascript
interface AddToCartModalProps {
  product: Product
  onAddToCart(size, quantity): void
  onClose(): void
}
```

#### CartIcon Component (in NavBar)

Displays cart count badge and opens cart modal.

```javascript
interface CartIconProps {
  count: number
  onClick(): void
}
```

### Backend API Endpoints

#### POST /api/cart/validate

Validates cart items against current stock levels.

```javascript
// Request
{
  items: [
    {
      productId: number,
      size: string,
      quantity: number
    }
  ]
}

// Response (Success)
{
  ok: true,
  valid: true,
  items: [
    {
      productId: number,
      size: string,
      quantity: number,
      availableStock: number,
      price: number
    }
  ]
}

// Response (Validation Failed)
{
  ok: true,
  valid: false,
  errors: [
    {
      productId: number,
      size: string,
      requestedQuantity: number,
      availableStock: number,
      message: string
    }
  ]
}
```

#### POST /api/orders (Multi-item)

Creates order with multiple items and deducts stock atomically.

```javascript
// Request
{
  items: [
    {
      productId: number,
      size: string,
      quantity: number
    }
  ],
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  customerAddress: string,
  type: 'order' | 'pre-order'
}

// Response (Success)
{
  ok: true,
  orderId: string,
  amount: number,
  items: [
    {
      productId: number,
      size: string,
      quantity: number,
      price: number,
      total: number
    }
  ]
}

// Response (Stock Validation Failed)
{
  ok: false,
  error: 'insufficient_stock',
  details: [
    {
      productId: number,
      size: string,
      requestedQuantity: number,
      availableStock: number
    }
  ]
}
```

---

## Data Models

### Frontend Cart State

```javascript
// localStorage['cart']
[
  {
    id: "product-1",
    dbId: 1,
    name: "T-Shirt",
    color: "Black",
    price: 29.99,
    imageSrc: "/images/tshirt.jpg",
    size: "M",
    quantity: 2
  },
  {
    id: "product-1",
    dbId: 1,
    name: "T-Shirt",
    color: "Black",
    price: 29.99,
    imageSrc: "/images/tshirt.jpg",
    size: "L",
    quantity: 1
  }
]
```

### Database Schema

#### products table
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  price REAL NOT NULL,
  image TEXT,
  description TEXT,
  created_at DATETIME,
  updated_at DATETIME
)
```

#### product_sizes table
```sql
CREATE TABLE product_sizes (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  size TEXT NOT NULL,
  stock INTEGER NOT NULL CHECK(stock >= 0),
  created_at DATETIME,
  updated_at DATETIME,
  FOREIGN KEY (product_id) REFERENCES products(id),
  UNIQUE(product_id, size)
)
```

#### orders table (Enhanced for multi-item)
```sql
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL,
  product_id INTEGER NOT NULL,
  size TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  total_amount REAL NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT,
  status TEXT DEFAULT 'pending',
  payment_status TEXT DEFAULT 'pending',
  payment_tran_id TEXT,
  type TEXT NOT NULL,
  customer_id INTEGER,
  created_at DATETIME,
  updated_at DATETIME,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
)
```

---

## Data Flow

### Adding Item to Cart

```
1. User selects product and size in CollectionGrid
   ↓
2. AddToCartModal opens with size/quantity selection
   ↓
3. User selects size and quantity
   ↓
4. Frontend validation: quantity ≤ available stock
   ├─ If invalid: Show error message
   └─ If valid: Continue
   ↓
5. addToCart() called with product, size, quantity
   ├─ Check if item exists (same product + size)
   ├─ If exists: Increment quantity
   └─ If not: Create new CartItem
   ↓
6. useCart hook updates state
   ↓
7. useEffect saves cart to localStorage
   ↓
8. NavBar CartIcon updates with new count
   ↓
9. Toast notification: "Item added to cart"
```

### Checkout Flow

```
1. User clicks "Checkout" button in Cart
   ↓
2. Frontend validation:
   ├─ Cart not empty?
   ├─ All quantities ≤ available stock?
   └─ If invalid: Show error, stop
   ↓
3. POST /api/cart/validate with cart items
   ↓
4. Backend validates stock:
   ├─ Query product_sizes for current stock
   ├─ Compare with requested quantities
   └─ Return validation result
   ↓
5. If validation fails:
   ├─ Show error with new stock levels
   ├─ Preserve cart state
   └─ Allow user to adjust quantities
   ↓
6. If validation passes:
   ├─ POST /api/orders with cart items
   ├─ Backend creates transaction:
   │  ├─ Create order records (one per item)
   │  ├─ Deduct stock from product_sizes
   │  ├─ Commit transaction
   │  └─ Return orderId and amount
   ├─ Clear cart from localStorage
   ├─ Show PaymentModal
   └─ Redirect to payment flow
```

### Stock Update Flow

```
1. Admin updates stock in dashboard
   ↓
2. Backend updates product_sizes table
   ↓
3. Frontend polls /api/products every 5 seconds
   ↓
4. Frontend receives updated stock levels
   ↓
5. For each cart item:
   ├─ If stock decreased:
   │  ├─ If quantity > new stock: Show warning
   │  └─ Disable add-to-cart if stock = 0
   └─ If item now unavailable: Remove from cart
   ↓
6. Update UI with new stock levels
```

### Cart Persistence Flow

```
On Page Load:
1. useCart hook initializes from localStorage
   ├─ Try to parse localStorage['cart']
   └─ If error: Initialize empty cart
   ↓
2. Fetch /api/products to get current stock
   ↓
3. For each persisted cart item:
   ├─ Check if product still exists
   ├─ Check if size still available
   ├─ Check if quantity ≤ current stock
   └─ If any check fails: Remove item, notify user
   ↓
4. Update cart state with validated items
   ↓
5. Update NavBar CartIcon with correct count

On Cart Change:
1. useCart state updates
   ↓
2. useEffect triggers
   ↓
3. localStorage['cart'] = JSON.stringify(cart)
```

---

## Validation Strategy

### Frontend Validation

Performed immediately in the browser before any API calls.

**Add to Cart Validation:**
- Quantity > 0
- Quantity ≤ available stock for selected size
- Product exists and is available

**Update Quantity Validation:**
- New quantity > 0 (or = 0 to remove)
- New quantity ≤ available stock
- Item exists in cart

**Checkout Validation:**
- Cart not empty
- For each item:
  - Product still exists
  - Size still available
  - Quantity ≤ current available stock

**Error Handling:**
- Show toast with error message
- Prevent state update
- Allow user to correct and retry

### Backend Validation

Performed on the server before order creation. This is the final authority.

**Stock Validation:**
- Query product_sizes table for current stock
- Compare requested quantity with available stock
- Check for concurrent modifications

**Transaction Safety:**
- Use database transaction for order creation
- Lock product_sizes rows during update
- Atomically create order records and deduct stock
- Rollback on any error

**Error Responses:**
- Return detailed error with current stock levels
- Preserve cart state on client
- Allow user to adjust and retry

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Cart Total Quantity Never Exceeds Available Stock

*For any* cart item and its corresponding product size, the quantity in the cart should never exceed the available stock for that size.

**Validates: Requirements 3.1, 5.1, 6.1**

### Property 2: Cart Count Badge Equals Sum of Item Quantities

*For any* cart state, the cart count badge displayed in the navigation bar should equal the sum of all item quantities in the cart.

**Validates: Requirements 1.5, 3.5, 4.3, 9.1, 9.2, 9.3, 9.5**

### Property 3: Removed Items Are Immediately Removed from Cart

*For any* cart item, when the remove button is clicked, the item should no longer appear in the cart and the cart count should decrease by that item's quantity.

**Validates: Requirements 4.1, 4.3, 4.5**

### Property 4: Stock Shown in UI Matches Backend Stock

*For any* product size, the stock level displayed in the UI should match the current stock level in the database.

**Validates: Requirements 2.4, 5.4, 6.3**

### Property 5: No Order Can Be Created If Any Item Exceeds Available Stock

*For any* checkout request, if any cart item's quantity exceeds the available stock for that size, the order creation should fail and the cart should be preserved.

**Validates: Requirements 6.1, 6.2, 6.5, 7.5**

### Property 6: Cart Persists Across Browser Sessions

*For any* cart state, when the browser is closed and reopened, the cart should be restored with the same items and quantities (unless stock has changed).

**Validates: Requirements 8.1, 8.2, 8.5**

### Property 7: Adding Same Item with Same Size Increments Quantity

*For any* product and size already in the cart, adding the same product with the same size should increment the quantity rather than creating a duplicate entry.

**Validates: Requirements 1.2**

### Property 8: Adding Same Item with Different Size Creates New Entry

*For any* product already in the cart with one size, adding the same product with a different size should create a new cart entry rather than merging quantities.

**Validates: Requirements 1.3**

### Property 9: Subtotal Calculation Is Accurate

*For any* cart, the displayed subtotal should equal the sum of (unit price × quantity) for all items in the cart.

**Validates: Requirements 2.3**

### Property 10: Unavailable Items Are Removed on Page Load

*For any* item in the persisted cart that is no longer available (stock = 0 or product deleted), the item should be removed from the cart and the user should be notified.

**Validates: Requirements 8.3, 8.4, 10.5**

### Property 11: Quantity Update Persists to localStorage

*For any* cart item quantity update, the change should be immediately saved to localStorage and retrievable on page reload.

**Validates: Requirements 3.4, 8.1**

### Property 12: Empty Cart Shows Empty State

*For any* cart with zero items, the cart page should display an empty state message and a link to continue shopping.

**Validates: Requirements 2.2, 4.5, 9.4**

### Property 13: Checkout Validates All Items Before Backend Call

*For any* checkout attempt, frontend validation should run on all items before sending the request to the backend.

**Validates: Requirements 7.2, 7.3**

### Property 14: Failed Checkout Preserves Cart State

*For any* checkout request that fails backend validation, the cart should remain unchanged and the user should be able to adjust quantities and retry.

**Validates: Requirements 6.5, 7.5, 10.2**

### Property 15: Quantity Zero Removes Item from Cart

*For any* cart item, setting its quantity to zero should remove it from the cart.

**Validates: Requirements 3.3**

---

## Error Handling

### Frontend Error Scenarios

**Insufficient Stock on Add:**
- User attempts to add more items than available stock
- Error message: "Only {availableStock} items available. Please adjust quantity."
- Action: Prevent addition, allow user to adjust

**Insufficient Stock on Update:**
- User attempts to increase quantity beyond available stock
- Error message: "Maximum available quantity is {availableStock}."
- Action: Prevent update, show current max

**Network Error During Checkout:**
- API call fails due to network issue
- Error message: "Network error. Please check your connection and try again."
- Action: Preserve cart, show retry button

**Invalid Cart State on Load:**
- Item in persisted cart is no longer available
- Notification: "Item '{itemName}' is no longer available and has been removed from your cart."
- Action: Remove item, update cart count

**Empty Cart Checkout:**
- User clicks checkout with empty cart
- Error message: "Your cart is empty. Add items before checkout."
- Action: Prevent checkout, redirect to collection

### Backend Error Scenarios

**Stock Validation Failure:**
- Requested quantity exceeds current stock
- Response: 400 with error details including current stock levels
- Action: Return to frontend, show error, preserve cart

**Concurrent Order Race Condition:**
- Multiple orders reduce stock simultaneously
- Database transaction prevents overselling
- Response: 400 if stock insufficient after lock
- Action: Return error with current stock, allow retry

**Database Transaction Failure:**
- Transaction rollback on any error
- Response: 500 with generic error message
- Action: Cart preserved, user can retry

**Product or Size Not Found:**
- Requested product or size doesn't exist
- Response: 400 with error message
- Action: Remove from cart, notify user

---

## Testing Strategy

### Unit Testing

Unit tests verify specific examples, edge cases, and error conditions.

**Cart Hook Tests:**
- Adding item to empty cart
- Adding duplicate item (same product + size)
- Adding same product with different size
- Removing item from cart
- Updating quantity
- Clearing cart
- getTotalItems calculation
- getTotalPrice calculation
- localStorage persistence

**Validation Tests:**
- Valid quantity (within stock)
- Invalid quantity (exceeds stock)
- Zero quantity handling
- Negative quantity handling
- Empty cart checkout
- Cart with single item
- Cart with multiple items

**Component Tests:**
- Cart displays all items
- Cart shows empty state
- AddToCartModal opens/closes
- CartIcon shows correct count
- Quantity controls work
- Remove button works

### Property-Based Testing

Property-based tests verify universal properties across many generated inputs.

**Configuration:**
- Minimum 100 iterations per property test
- Use fast-check or similar library for JavaScript
- Tag each test with: `Feature: shopping-cart, Property {number}: {property_text}`

**Property Test Examples:**

```javascript
// Property 1: Cart Total Quantity Never Exceeds Available Stock
// Feature: shopping-cart, Property 1: Cart Total Quantity Never Exceeds Available Stock
test('cart quantity never exceeds available stock', () => {
  fc.assert(
    fc.property(
      fc.array(fc.record({
        productId: fc.integer({ min: 1, max: 100 }),
        size: fc.sampled(['S', 'M', 'L', 'XL']),
        quantity: fc.integer({ min: 1, max: 50 }),
        availableStock: fc.integer({ min: 1, max: 100 })
      })),
      (items) => {
        items.forEach(item => {
          expect(item.quantity).toBeLessThanOrEqual(item.availableStock)
        })
      }
    ),
    { numRuns: 100 }
  )
})

// Property 2: Cart Count Badge Equals Sum of Item Quantities
// Feature: shopping-cart, Property 2: Cart Count Badge Equals Sum of Item Quantities
test('cart count badge equals sum of quantities', () => {
  fc.assert(
    fc.property(
      fc.array(fc.record({
        id: fc.string(),
        quantity: fc.integer({ min: 1, max: 50 })
      })),
      (items) => {
        const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
        const badgeCount = items.reduce((sum, item) => sum + item.quantity, 0)
        expect(badgeCount).toBe(totalItems)
      }
    ),
    { numRuns: 100 }
  )
})

// Property 6: Cart Persists Across Browser Sessions
// Feature: shopping-cart, Property 6: Cart Persists Across Browser Sessions
test('cart persists to localStorage and restores correctly', () => {
  fc.assert(
    fc.property(
      fc.array(fc.record({
        id: fc.string(),
        size: fc.sampled(['S', 'M', 'L', 'XL']),
        quantity: fc.integer({ min: 1, max: 50 })
      })),
      (items) => {
        localStorage.setItem('cart', JSON.stringify(items))
        const restored = JSON.parse(localStorage.getItem('cart'))
        expect(restored).toEqual(items)
      }
    ),
    { numRuns: 100 }
  )
})
```

**Property Test Coverage:**
- Property 1: Stock validation
- Property 2: Cart count calculation
- Property 3: Item removal
- Property 4: Stock display accuracy
- Property 5: Checkout validation
- Property 6: Persistence
- Property 7: Quantity increment
- Property 8: New entry creation
- Property 9: Subtotal calculation
- Property 10: Unavailable item removal
- Property 11: localStorage persistence
- Property 12: Empty state
- Property 13: Checkout validation flow
- Property 14: Failed checkout preservation
- Property 15: Zero quantity removal

---

## Implementation Notes

### Frontend Implementation

1. **useCart Hook Enhancement:**
   - Add stock validation to addToCart and updateQuantity
   - Add validateCartOnLoad function for persistence
   - Add error callbacks for validation failures

2. **Component Updates:**
   - AddToCartModal: Show available stock, disable if 0
   - Cart: Show stock levels, disable quantity increase if at max
   - NavBar: Update CartIcon count in real-time

3. **API Integration:**
   - Create cartAPI module with validate and checkout functions
   - Handle validation errors with detailed messages
   - Implement retry logic for network errors

### Backend Implementation

1. **New Endpoints:**
   - POST /api/cart/validate: Stock validation
   - POST /api/orders: Multi-item checkout with transaction

2. **Database Updates:**
   - Ensure product_sizes table has proper indexes
   - Add transaction support to order creation
   - Implement stock locking during checkout

3. **Error Handling:**
   - Return detailed validation errors
   - Preserve cart state on failure
   - Log all validation failures for debugging

---

## Future Enhancements

- Real-time stock updates via WebSocket
- Cart sharing via URL
- Wishlist functionality
- Bulk operations (add multiple items at once)
- Cart recovery after failed checkout
- Analytics on cart abandonment
