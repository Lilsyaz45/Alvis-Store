# 🚀 Quick Start Guide

## What's Been Built

A complete e-commerce platform with:
- ✅ Customer authentication (register, login, logout)
- ✅ Shopping cart with persistence
- ✅ Multi-item checkout
- ✅ Order management
- ✅ PayWay payment integration (test mode)

## Running the Application

### 1. Start the Backend
```bash
node server/index.js
```
Server runs on: http://localhost:4000

### 2. Start the Frontend
```bash
cd frontend
npm run dev
```
Frontend runs on: http://localhost:5173

### 3. Run Tests
```bash
node server/test-ecommerce-flow.js
```
Expected: 20/20 tests passing ✅

## User Flow

1. **Register/Login**
   - Click "Login / Sign Up" in navbar
   - Register with name, email, phone, address, password
   - Or login with existing credentials

2. **Browse Products**
   - View products in collection grid
   - See prices and availability

3. **Add to Cart**
   - Click "Add to Cart" on any product
   - Select size and quantity
   - Item added to cart (persisted in browser)

4. **View Cart**
   - Click cart icon in navbar
   - See all items with prices
   - Adjust quantities or remove items

5. **Checkout**
   - Click "Proceed to Checkout"
   - Review/edit delivery information
   - Click "Confirm & Pay"
   - See payment QR code (test mode)

## API Endpoints

### Authentication
- `POST /api/customer/auth/register` - Register
- `POST /api/customer/auth/login` - Login
- `POST /api/customer/auth/logout` - Logout
- `GET /api/customers/profile` - Get profile (protected)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - List orders
- `GET /api/orders/:orderId` - Get order details

### Products
- `GET /api/products` - List products

## Test Results

```
✅ 20/20 Tests Passing

Authentication (8/8):
✅ Registration, Login, Profile, Logout

Orders (6/6):
✅ Single/Multi-item, Stock, Retrieval

Security (6/6):
✅ Rate limiting, Validation, Error handling
```

## Key Features

### Security
- Password hashing (bcrypt)
- JWT authentication (24-hour tokens)
- Rate limiting (5 attempts per 15 min)
- Input validation

### User Experience
- Modal-based UI
- Real-time validation
- Toast notifications
- Cart persistence
- Loading states

### Data Management
- Multi-item orders
- Stock validation
- Transaction-based atomicity
- Order tracking

## Configuration

### Development Mode
- PayWay test mode enabled (mock QR codes)
- SQLite database
- Sandbox credentials

### Production Mode (When Ready)
1. Disable test mode: `PAYWAY_TEST_MODE=false`
2. Get production PayWay credentials
3. Update `.env` with production settings
4. Switch to PostgreSQL/MySQL
5. Deploy to production server

## File Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginModal.jsx
│   │   │   └── RegisterModal.jsx
│   │   ├── AddToCartModal.jsx
│   │   ├── Cart.jsx
│   │   ├── CartCheckoutModal.jsx
│   │   └── NavBar.jsx
│   ├── contexts/
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   └── App.jsx

server/
├── src/
│   ├── routes/
│   │   ├── customer-auth.js
│   │   ├── customer.js
│   │   └── orders.js
│   ├── services/
│   │   └── customer-auth.js
│   ├── middleware/
│   │   └── auth.js
│   └── migrations/
│       └── 001-ecommerce-setup.js
└── test-ecommerce-flow.js
```

## Troubleshooting

### Server won't start
```bash
# Check if port 4000 is in use
lsof -i :4000
# Kill process if needed
kill -9 <PID>
```

### Tests failing
```bash
# Make sure server is running
node server/index.js

# Then run tests in another terminal
node server/test-ecommerce-flow.js
```

### Cart not persisting
- Check browser localStorage is enabled
- Clear cache and reload page

### PayWay QR not showing
- Test mode is enabled by default (mock QR)
- For real QR codes, disable test mode and use production credentials

## Next Steps

1. **Phase 6.2**: Add UI polish and animations
2. **Phase 6.3**: Complete documentation
3. **Production**: Deploy with real PayWay credentials

## Support

For issues or questions:
1. Check test results: `node server/test-ecommerce-flow.js`
2. Review error messages in browser console
3. Check server logs for backend errors
4. Verify `.env` configuration

---

**Status**: ✅ Ready to Use
**Version**: 1.0.0
**Last Updated**: March 21, 2026
