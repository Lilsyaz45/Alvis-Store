# Requirements Document

## Introduction

This document specifies requirements for a secure admin dashboard for the ALVIS e-commerce platform. The dashboard provides authenticated administrators with capabilities to manage orders, track inventory, analyze sales data, and perform administrative operations. The system addresses critical security vulnerabilities in the existing platform while maintaining compatibility with the current Express.js/SQLite backend and React/Vite frontend.

## Glossary

- **Admin_Dashboard**: The web-based administrative interface for managing the ALVIS e-commerce platform
- **Authentication_System**: The JWT-based authentication mechanism that validates admin identity
- **Order_Manager**: The subsystem responsible for viewing and modifying order records
- **Stock_Manager**: The subsystem responsible for tracking and updating product inventory by size
- **Analytics_Engine**: The subsystem that computes and displays sales metrics and statistics
- **Admin_User**: The authenticated administrator operating the dashboard
- **Order**: A customer purchase record containing product, size, quantity, customer details, and payment status
- **Product**: A streetwear item (t-shirt) available in sizes S, M, L, XL
- **Stock_Level**: The available quantity for a specific product-size combination
- **Payment_Status**: The state of payment processing (pending, paid, confirmed, cancelled)
- **Session_Token**: A JWT token that proves authentication for API requests
- **Stock_Transaction**: An atomic database operation that modifies inventory levels
- **Rate_Limiter**: A mechanism that restricts the frequency of authentication attempts

## Requirements

### Requirement 1: Admin Authentication

**User Story:** As an administrator, I want to securely log into the admin dashboard, so that only authorized personnel can access administrative functions.

#### Acceptance Criteria

1. WHEN the Admin_User submits valid credentials, THE Authentication_System SHALL generate a Session_Token valid for 8 hours
2. WHEN the Admin_User submits invalid credentials, THE Authentication_System SHALL return an authentication error without revealing whether the username or password was incorrect
3. THE Authentication_System SHALL hash passwords using bcrypt with a cost factor of 10 or higher
4. WHEN the Admin_User requests logout, THE Authentication_System SHALL invalidate the Session_Token
5. THE Rate_Limiter SHALL restrict login attempts to 5 attempts per IP address per 15 minute window
6. WHEN the rate limit is exceeded, THE Authentication_System SHALL reject login attempts for 15 minutes

### Requirement 2: Protected Admin Endpoints

**User Story:** As a security administrator, I want all admin endpoints to require authentication, so that unauthorized users cannot access or modify system data.

#### Acceptance Criteria

1. WHEN a request to any /api/admin/* endpoint lacks a valid Session_Token, THE Admin_Dashboard SHALL return HTTP 401 Unauthorized
2. WHEN a Session_Token has expired, THE Admin_Dashboard SHALL return HTTP 401 Unauthorized
3. WHEN a Session_Token is invalid or tampered, THE Admin_Dashboard SHALL return HTTP 401 Unauthorized
4. THE Admin_Dashboard SHALL validate the Session_Token signature using the JWT secret key
5. THE Admin_Dashboard SHALL apply CORS restrictions allowing only the configured admin domain origin

### Requirement 3: Order Viewing and Filtering

**User Story:** As an administrator, I want to view and filter orders, so that I can monitor sales and find specific transactions.

#### Acceptance Criteria

1. WHEN the Admin_User requests the orders list, THE Order_Manager SHALL return all orders with customer info, product, size, quantity, and Payment_Status
2. WHERE a status filter is specified, THE Order_Manager SHALL return only orders matching that Payment_Status
3. WHERE a date range filter is specified, THE Order_Manager SHALL return only orders created within that date range
4. WHERE a product filter is specified, THE Order_Manager SHALL return only orders containing that Product
5. WHERE a search term is provided, THE Order_Manager SHALL return orders where the order ID or customer name contains that term
6. THE Order_Manager SHALL return order details including customer name, email, phone, address, product name, size, quantity, total price, and Payment_Status

### Requirement 4: Order Status Management

**User Story:** As an administrator, I want to manually confirm or cancel orders, so that I can handle payment verification and order issues.

#### Acceptance Criteria

1. WHEN the Admin_User confirms an order, THE Order_Manager SHALL update the Payment_Status to confirmed
2. WHEN the Admin_User cancels an order, THE Order_Manager SHALL update the Payment_Status to cancelled
3. WHEN an order is cancelled, THE Stock_Manager SHALL restore the Stock_Level for the associated product-size combination
4. THE Order_Manager SHALL record the timestamp of status changes
5. WHEN an order status update fails, THE Order_Manager SHALL return a descriptive error message

### Requirement 5: Order Export

**User Story:** As an administrator, I want to export orders to CSV, so that I can analyze data in external tools or create reports.

#### Acceptance Criteria

1. WHEN the Admin_User requests order export, THE Order_Manager SHALL generate a CSV file containing all visible orders
2. THE Order_Manager SHALL include columns for order ID, date, customer name, email, phone, product, size, quantity, price, and Payment_Status
3. THE Order_Manager SHALL apply current filters to the export
4. THE Order_Manager SHALL return the CSV with appropriate content-type headers for download

### Requirement 6: Stock Level Viewing

**User Story:** As an administrator, I want to view current stock levels for all products and sizes, so that I can monitor inventory availability.

#### Acceptance Criteria

1. WHEN the Admin_User requests stock levels, THE Stock_Manager SHALL return all Products with Stock_Level for each size (S, M, L, XL)
2. THE Stock_Manager SHALL indicate low stock when Stock_Level is less than 3 units
3. THE Stock_Manager SHALL display the product name, image, and Stock_Level for each size
4. THE Stock_Manager SHALL calculate and display total stock across all sizes for each Product

### Requirement 7: Stock Level Updates

**User Story:** As an administrator, I want to update stock levels for specific product-size combinations, so that I can maintain accurate inventory records.

#### Acceptance Criteria

1. WHEN the Admin_User updates a Stock_Level, THE Stock_Manager SHALL validate that the new value is a non-negative integer
2. WHEN validation passes, THE Stock_Manager SHALL execute a Stock_Transaction to update the database
3. THE Stock_Manager SHALL use database transactions to ensure atomic updates
4. WHEN a Stock_Transaction fails, THE Stock_Manager SHALL rollback changes and return an error
5. THE Stock_Manager SHALL record the timestamp and new Stock_Level in the stock history

### Requirement 8: Bulk Stock Updates

**User Story:** As an administrator, I want to update multiple stock levels simultaneously, so that I can efficiently manage inventory after restocking.

#### Acceptance Criteria

1. WHEN the Admin_User submits bulk stock updates, THE Stock_Manager SHALL validate all entries before applying any changes
2. WHEN validation fails for any entry, THE Stock_Manager SHALL reject the entire batch and return validation errors
3. WHEN validation passes, THE Stock_Manager SHALL execute all updates within a single Stock_Transaction
4. IF any update fails, THE Stock_Manager SHALL rollback all changes in the batch
5. THE Stock_Manager SHALL return a summary of successful updates

### Requirement 9: Stock Audit Log

**User Story:** As an administrator, I want to view stock change history, so that I can audit inventory modifications and track discrepancies.

#### Acceptance Criteria

1. WHEN stock levels change, THE Stock_Manager SHALL record the Product, size, previous Stock_Level, new Stock_Level, timestamp, and reason
2. WHEN the Admin_User requests stock history, THE Stock_Manager SHALL return audit log entries sorted by timestamp descending
3. WHERE a Product filter is specified, THE Stock_Manager SHALL return only history for that Product
4. WHERE a date range is specified, THE Stock_Manager SHALL return only history within that range
5. THE Stock_Manager SHALL record the reason as "admin_update", "order_placed", or "order_cancelled"

### Requirement 10: Revenue Analytics

**User Story:** As an administrator, I want to view revenue metrics, so that I can track business performance.

#### Acceptance Criteria

1. WHEN the Admin_User requests analytics, THE Analytics_Engine SHALL calculate total revenue from all confirmed orders
2. THE Analytics_Engine SHALL calculate revenue for the current calendar month
3. THE Analytics_Engine SHALL calculate revenue for the current calendar week (Monday to Sunday)
4. THE Analytics_Engine SHALL calculate revenue for the current day
5. THE Analytics_Engine SHALL only include orders with Payment_Status of confirmed or paid in revenue calculations

### Requirement 11: Order Statistics

**User Story:** As an administrator, I want to view order statistics, so that I can understand order volume and status distribution.

#### Acceptance Criteria

1. WHEN the Admin_User requests analytics, THE Analytics_Engine SHALL count total orders across all Payment_Status values
2. THE Analytics_Engine SHALL count orders grouped by Payment_Status (pending, paid, confirmed, cancelled)
3. THE Analytics_Engine SHALL display the count for each Payment_Status category
4. THE Analytics_Engine SHALL calculate the percentage of orders in each Payment_Status category

### Requirement 12: Product and Size Analytics

**User Story:** As an administrator, I want to see which products and sizes sell most, so that I can optimize inventory purchasing decisions.

#### Acceptance Criteria

1. WHEN the Admin_User requests analytics, THE Analytics_Engine SHALL rank Products by total quantity sold
2. THE Analytics_Engine SHALL rank sizes (S, M, L, XL) by total quantity sold across all Products
3. THE Analytics_Engine SHALL display the top 5 Products by sales volume
4. THE Analytics_Engine SHALL display quantity sold for each size
5. THE Analytics_Engine SHALL only include confirmed orders in sales calculations

### Requirement 13: Recent Orders Display

**User Story:** As an administrator, I want to see recent orders on the dashboard, so that I can quickly monitor new transactions.

#### Acceptance Criteria

1. WHEN the Admin_User views the analytics dashboard, THE Analytics_Engine SHALL display the 10 most recent orders
2. THE Analytics_Engine SHALL sort orders by creation timestamp descending
3. THE Analytics_Engine SHALL display order ID, customer name, Product, size, quantity, and Payment_Status for each order
4. THE Analytics_Engine SHALL update the list when new orders are placed

### Requirement 14: Input Validation

**User Story:** As a security administrator, I want all admin inputs validated, so that injection attacks and data corruption are prevented.

#### Acceptance Criteria

1. WHEN the Admin_User submits any form data, THE Admin_Dashboard SHALL validate data types match expected schemas
2. WHEN string inputs are received, THE Admin_Dashboard SHALL sanitize inputs to prevent SQL injection
3. WHEN numeric inputs are received, THE Admin_Dashboard SHALL validate they are within acceptable ranges
4. WHEN validation fails, THE Admin_Dashboard SHALL return HTTP 400 Bad Request with specific validation errors
5. THE Admin_Dashboard SHALL reject requests with unexpected or additional fields

### Requirement 15: Session Security

**User Story:** As a security administrator, I want secure session management, so that session hijacking is prevented.

#### Acceptance Criteria

1. THE Authentication_System SHALL include the admin user ID and expiration timestamp in the Session_Token payload
2. THE Authentication_System SHALL sign Session_Tokens using a secret key of at least 32 characters
3. WHERE the environment is production, THE Admin_Dashboard SHALL set the Secure flag on session cookies
4. THE Admin_Dashboard SHALL set the HttpOnly flag on session cookies
5. THE Admin_Dashboard SHALL set the SameSite attribute to Strict on session cookies

### Requirement 16: Race Condition Prevention

**User Story:** As a developer, I want stock updates to be atomic, so that concurrent order processing does not cause inventory errors.

#### Acceptance Criteria

1. WHEN multiple orders are placed simultaneously, THE Stock_Manager SHALL process Stock_Transactions sequentially using database locks
2. THE Stock_Manager SHALL use row-level locking when reading Stock_Level for update
3. WHEN a Stock_Transaction is in progress, THE Stock_Manager SHALL block other transactions on the same product-size combination
4. IF Stock_Level becomes negative during a transaction, THE Stock_Manager SHALL rollback the transaction and return an out-of-stock error
5. THE Stock_Manager SHALL release locks after transaction commit or rollback

### Requirement 17: Admin Route Protection

**User Story:** As a developer, I want the admin frontend routes protected, so that unauthenticated users cannot access admin pages.

#### Acceptance Criteria

1. WHEN an unauthenticated user navigates to /admin/*, THE Admin_Dashboard SHALL redirect to the login page
2. WHEN a Session_Token is present in browser storage, THE Admin_Dashboard SHALL validate it before rendering admin pages
3. WHEN Session_Token validation fails, THE Admin_Dashboard SHALL clear the token and redirect to login
4. THE Admin_Dashboard SHALL check authentication status on initial page load and route changes
5. WHEN the Admin_User logs out, THE Admin_Dashboard SHALL clear the Session_Token from browser storage and redirect to login

### Requirement 18: Error Handling and Logging

**User Story:** As a system administrator, I want errors logged securely, so that I can troubleshoot issues without exposing sensitive data.

#### Acceptance Criteria

1. WHEN an error occurs in admin endpoints, THE Admin_Dashboard SHALL log the error with timestamp, endpoint, and error message
2. THE Admin_Dashboard SHALL not include sensitive data (passwords, tokens, customer payment info) in logs
3. WHEN a database error occurs, THE Admin_Dashboard SHALL return a generic error message to the client
4. THE Admin_Dashboard SHALL log authentication failures with IP address and timestamp
5. THE Admin_Dashboard SHALL log all admin actions (order updates, stock changes) with Admin_User identifier and timestamp
