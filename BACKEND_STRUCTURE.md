# Backend Structure - Professional Implementation

## Overview
Restructured the backend with proper MVC architecture, database integration, and business logic separation.

## New Structure

```
server/
├── src/
│   ├── config/
│   │   └── database.js          # SQLite database configuration
│   ├── models/
│   │   ├── Product.js           # Product model with stock management
│   │   └── Order.js             # Order model with payment tracking
│   ├── routes/
│   │   ├── products.js          # Product endpoints
│   │   ├── orders.js            # Order creation and management
│   │   └── payment.js           # Payment callback and status
│   ├── services/
│   │   ├── telegram.js          # Telegram notification service
│   │   └── payway.js            # PayWay payment integration
│   ├── middleware/
│   │   └── errorHandler.js     # Global error handling
│   ├── index.js                 # Main server file
│   └── seed.js                  # Database seeding script
├── database.sqlite              # SQLite database file
├── .env                         # Environment variables
└── package.json
```

## Database Schema

### Products Table
- `id` - Auto-increment primary key
- `name` - Product name
- `price` - Product price (decimal)
- `stock` - Available quantity
- `image` - Image filename
- `description` - Product description
- `created_at` - Timestamp
- `updated_at` - Timestamp

### Orders Table
- `id` - Auto-increment primary key
- `order_id` - Unique order identifier (ALVIS-timestamp)
- `product_id` - Foreign key to products
- `quantity` - Order quantity
- `total_amount` - Total price
- `customer_name` - Customer full name
- `customer_email` - Customer email
- `customer_phone` - Customer phone
- `customer_address` - Delivery address (optional)
- `status` - Order status (pending/confirmed/cancelled)
- `payment_status` - Payment status (pending/paid/failed)
- `payment_tran_id` - PayWay transaction ID
- `type` - Order type (order/pre-order)
- `created_at` - Timestamp
- `updated_at` - Timestamp

## API Endpoints

### Products
- `GET /api/products` - Get all products with stock > 0
- `GET /api/products/:id` - Get single product

### Orders
- `POST /api/orders` - Create new order
  - Validates stock availability
  - Creates order in database
  - Generates PayWay QR code
  - Returns QR for payment
  
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/:orderId` - Get specific order

### Payment
- `POST /api/payment/callback` - PayWay callback endpoint
  - Updates payment status
  - Decreases product stock
  - Sends invoice to Telegram
  
- `GET /api/payment/status/:orderId` - Check payment status

## Business Logic Flow

1. **Customer places order:**
   - Frontend sends order request with product ID, quantity, customer info
   - Backend validates stock availability
   - Creates order record with status "pending"
   - Generates PayWay QR code
   - Returns QR to frontend

2. **Customer scans and pays:**
   - Customer scans QR with banking app
   - Completes payment in their app
   - PayWay sends callback to `/api/payment/callback`

3. **Payment callback processing:**
   - Validates payment status
   - Updates order payment_status to "paid"
   - Decreases product stock by order quantity
   - Updates order status to "confirmed"
   - Sends invoice to Telegram
   - Returns success response

4. **Frontend polling:**
   - Payment modal polls `/api/payment/status/:orderId` every 3 seconds
   - Detects when payment is confirmed
   - Shows success message and closes modal

## Stock Management

- Stock is checked before order creation
- Stock is only decreased after successful payment
- Atomic operations prevent overselling
- Database constraints ensure data integrity

## Commands

```bash
# Seed database with initial products
npm run seed

# Start development server
npm run dev

# Start production server
npm start
```

## Environment Variables

```env
# Telegram
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# Server
PORT=4000

# PayWay
PAYWAY_ENV=sandbox  # or 'production'
PAYWAY_MERCHANT_ID=your_merchant_id
PAYWAY_API_KEY=your_api_key
```

## Next Steps

1. Add authentication for admin endpoints
2. Add order history page for customers
3. Add admin dashboard to view orders and manage stock
4. Add email notifications
5. Add order cancellation logic
6. Add refund handling
7. Migrate to PostgreSQL for production
8. Add Redis for caching and session management
9. Add rate limiting
10. Add request validation middleware
