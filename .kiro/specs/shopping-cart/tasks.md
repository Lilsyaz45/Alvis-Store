# Implementation Plan: Shopping Cart

## Overview

The Shopping Cart implementation follows a phased approach, starting with backend foundation for stock validation, then building multi-item order support, followed by frontend state management and UI components, and finally integrating the complete checkout flow with comprehensive testing.

Each phase builds incrementally on previous work, with property-based tests validating universal correctness properties and unit tests covering specific examples and edge cases.

---

## Phase 1: Backend Foundation (Stock Validation)

- [x] 1.1 Create /api/cart/validate endpoint
  - Implement POST endpoint that accepts cart items array
  - Query product_sizes table for current stock levels
  - Compare requested quantities against available stock
  - Return validation result with available stock for each item
  - _Requirements: 6.1, 6.3_

- [x] 1.2 Implement stock validation logic
  - Create validateStock(items) function in business logic layer
  - Check each item's quantity against product_sizes.stock
  - Return detailed error information for failed validations
  - Handle missing products or sizes gracefully
  - _Requirements: 6.1, 6.2_

- [ ]* 1.3 Write property test for stock validation
  - **Property 1: Cart Total Quantity Never Exceeds Available Stock**
  - **Validates: Requirements 6.1, 6.2**
  - Test that validation rejects any quantity exceeding available stock
  - Test that validation accepts quantities within available stock
  - Test edge case: quantity equals available stock (should pass)

- [x] 1.4 Add database transaction support for orders
  - Implement transaction wrapper in database layer
  - Ensure atomicity for order creation and stock deduction
  - Add rollback handling for transaction failures
  - _Requirements: 6.4_

- [ ]* 1.5 Write unit tests for stock validation edge cases
  - Test zero quantity handling
  - Test negative quantity rejection
  - Test missing product handling
  - Test missing size handling
  - Test concurrent stock updates

---

## Phase 2: Backend Multi-Item Orders

- [x] 2.1 Update /api/orders endpoint to handle multiple items
  - Modify endpoint to accept array of items instead of single item
  - Validate all items before creating order records
  - Create one order record per item with shared order_id
  - _Requirements: 7.4, 6.1_

- [x] 2.2 Implement atomic order creation with stock deduction
  - Wrap order creation in database transaction
  - Create order records for all items
  - Deduct stock from product_sizes for each item
  - Commit transaction only if all operations succeed
  - _Requirements: 6.4, 6.1_

- [ ]* 2.3 Write property test for order atomicity
  - **Property 5: No Order Can Be Created If Any Item Exceeds Available Stock**
  - **Validates: Requirements 6.1, 6.2, 6.5, 7.5**
  - Test that order fails if any single item exceeds stock
  - Test that stock is not deducted if order fails
  - Test that cart is preserved on failure

- [ ] 2.4 Add error handling for stock failures
  - Return 400 with detailed error when stock insufficient
  - Include current stock levels in error response
  - Preserve cart state (no partial order creation)
  - _Requirements: 6.2, 6.5, 7.5_

- [ ]* 2.5 Write unit tests for concurrent order scenarios
  - Test two simultaneous orders for same product
  - Test stock deduction accuracy
  - Test transaction rollback on failure
  - Test error response format

---

## Phase 3: Frontend Cart State Management

- [x] 3.1 Enhance useCart hook with stock validation
  - Add validateQuantity(productId, size, quantity) function
  - Add validateCartOnLoad() function for persistence validation
  - Add error callback parameter to addToCart and updateQuantity
  - Return validation errors with available stock information
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 3.2 Add localStorage initialization with validation
  - Parse localStorage['cart'] on hook initialization
  - Validate each persisted item against current stock
  - Remove items that are no longer available
  - Notify user of removed items via callback
  - _Requirements: 8.3, 8.4, 10.5_

- [ ]* 3.3 Write property test for cart persistence
  - **Property 6: Cart Persists Across Browser Sessions**
  - **Validates: Requirements 8.1, 8.2, 8.5**
  - Test that cart is saved to localStorage on every change
  - Test that cart is restored correctly on page load
  - Test that restored cart matches original cart

- [x] 3.4 Implement cart persistence on page load
  - Call validateCartOnLoad() in useEffect on mount
  - Fetch /api/products to get current stock levels
  - Validate each persisted item
  - Update cart state with validated items
  - _Requirements: 8.2, 8.3, 8.4_

- [ ]* 3.5 Write property test for cart count calculation
  - **Property 2: Cart Count Badge Equals Sum of Item Quantities**
  - **Validates: Requirements 1.5, 3.5, 4.3, 9.1, 9.2, 9.3, 9.5**
  - Test that getTotalItems() returns sum of all quantities
  - Test with single item, multiple items, and empty cart
  - Test after adding, removing, and updating items

- [x] 3.6 Add error callbacks to cart operations
  - Pass onValidationError callback to addToCart
  - Pass onValidationError callback to updateQuantity
  - Pass onUnavailableItems callback to validateCartOnLoad
  - Ensure callbacks receive detailed error information
  - _Requirements: 10.1, 10.4, 10.5_

---

## Phase 4: Frontend Cart UI Components

- [ ] 4.1 Update Cart component to show stock levels
  - Display current available stock for each item's size
  - Show warning if quantity is close to available stock
  - Disable quantity increase button if at maximum stock
  - _Requirements: 2.4, 5.4_

- [x] 4.2 Update AddToCartModal with stock validation
  - Display available stock for selected size
  - Disable add-to-cart button if stock is zero
  - Show error message if quantity exceeds available stock
  - Allow user to adjust quantity before adding
  - _Requirements: 5.1, 5.2, 5.5_

- [ ]* 4.3 Write property test for item removal
  - **Property 3: Removed Items Are Immediately Removed from Cart**
  - **Validates: Requirements 4.1, 4.3, 4.5**
  - Test that remove button removes item from cart
  - Test that cart count decreases by item quantity
  - Test that removed item no longer appears in cart

- [x] 4.4 Update CartIcon with real-time count
  - Display sum of all item quantities
  - Update immediately when items added/removed/updated
  - Hide badge when cart is empty
  - _Requirements: 1.5, 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ]* 4.5 Write unit tests for Cart component
  - Test displaying all cart items
  - Test empty cart message
  - Test subtotal calculation
  - Test quantity controls
  - Test remove button

- [x] 4.6 Add error messages and user feedback
  - Show toast for stock validation errors
  - Show toast for successful add/remove/update
  - Display error details in modals
  - Show loading state during API calls
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

---

## Phase 5: Frontend Checkout Flow

- [x] 5.1 Implement checkout button in Cart component
  - Add checkout button to Cart component
  - Disable button if cart is empty
  - Show loading state during checkout
  - _Requirements: 7.1_

- [x] 5.2 Add frontend validation before API call
  - Validate cart is not empty
  - Validate all items have quantity > 0
  - Validate all quantities ≤ available stock
  - Show error message if validation fails
  - _Requirements: 7.1, 7.2_

- [ ]* 5.3 Write property test for checkout validation
  - **Property 13: Checkout Validates All Items Before Backend Call**
  - **Validates: Requirements 7.2, 7.3**
  - Test that checkout fails if cart is empty
  - Test that checkout fails if any item exceeds stock
  - Test that checkout succeeds if all items valid

- [x] 5.4 Integrate with /api/cart/validate endpoint
  - Call /api/cart/validate before creating order
  - Pass all cart items to validation endpoint
  - Handle validation response
  - _Requirements: 7.3_

- [x] 5.5 Handle validation errors and allow retry
  - Display error message with current stock levels
  - Allow user to adjust quantities
  - Preserve cart state
  - Allow user to retry checkout
  - _Requirements: 7.5, 10.1, 10.2_

- [ ]* 5.6 Write property test for failed checkout preservation
  - **Property 14: Failed Checkout Preserves Cart State**
  - **Validates: Requirements 6.5, 7.5, 10.2**
  - Test that cart unchanged after failed validation
  - Test that user can adjust and retry
  - Test that error details are provided

---

## Phase 6: Integration & Testing

- [x] 6.1 Test end-to-end cart flow
  - Add item to cart from collection
  - View cart with correct items and prices
  - Update quantity
  - Remove item
  - Verify cart count updates throughout
  - _Requirements: 1.1, 1.5, 2.1, 3.1, 3.5, 4.1, 4.3_

- [x]* 6.2 Test stock validation (frontend + backend)
  - Add item with quantity at stock limit
  - Attempt to add more than available
  - Verify frontend prevents addition
  - Verify backend rejects if stock changed
  - _Requirements: 5.1, 5.2, 6.1, 6.2_

- [x]* 6.3 Test cart persistence
  - Add items to cart
  - Close browser/refresh page
  - Verify cart restored with same items
  - Verify cart count correct
  - _Requirements: 8.1, 8.2, 8.5_

- [ ]* 6.4 Test concurrent orders
  - Simulate two users ordering same product
  - Verify stock deducted correctly
  - Verify no overselling occurs
  - Verify both orders succeed or one fails appropriately
  - _Requirements: 6.4_

- [x]* 6.5 Test error scenarios
  - Network error during checkout
  - Product becomes unavailable
  - Stock decreases below cart quantity
  - Invalid cart state on load
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 6.6 Checkpoint - Ensure all tests pass
  - Run all unit tests
  - Run all property-based tests
  - Run all integration tests
  - Verify no console errors
  - Ensure all requirements covered

---

## Property-Based Tests Summary

The following properties are validated through property-based tests:

| Property | Test Task | Requirements |
|----------|-----------|--------------|
| 1. Cart Total Quantity Never Exceeds Available Stock | 1.3 | 6.1, 6.2 |
| 2. Cart Count Badge Equals Sum of Item Quantities | 3.5 | 1.5, 3.5, 4.3, 9.1-9.5 |
| 3. Removed Items Are Immediately Removed from Cart | 4.3 | 4.1, 4.3, 4.5 |
| 5. No Order Can Be Created If Any Item Exceeds Available Stock | 2.3 | 6.1, 6.2, 6.5, 7.5 |
| 6. Cart Persists Across Browser Sessions | 3.3 | 8.1, 8.2, 8.5 |
| 13. Checkout Validates All Items Before Backend Call | 5.3 | 7.2, 7.3 |
| 14. Failed Checkout Preserves Cart State | 5.6 | 6.5, 7.5, 10.2 |

---

## Unit Tests Summary

Unit tests are included as sub-tasks under implementation tasks and cover:

- Stock validation edge cases (1.5)
- Concurrent order scenarios (2.5)
- Cart component functionality (4.5)
- Error handling and user feedback (throughout)

---

## Notes

- Tasks marked with `*` are optional property-based and unit tests that can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- All code should follow existing project patterns and conventions
- Frontend uses React with custom hooks; backend uses Express.js with SQLite
