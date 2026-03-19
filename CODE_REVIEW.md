# Code Review - ALVIS E-Commerce Platform

**Review Date**: March 17, 2026  
**Reviewer**: Kiro AI + Context Gatherer Analysis  
**Status**: ⚠️ CRITICAL ISSUES FOUND - Action Required Before Production

---

## Executive Summary

The application has a solid foundation with proper MVC architecture, size-based inventory tracking, and payment integration. However, **several critical security vulnerabilities must be addressed before going to production**, particularly around authentication, payment validation, and credential management.

**Overall Grade**: C+ (Functional but needs security hardening)

---

## 🔴 CRITICAL ISSUES (Fix Immediately)

### 1. Exposed Credentials in Version Control
**Severity**: CRITICAL  
**File**: `server/.env`

```env
TELEGRAM_BOT_TOKEN=8695061414:AAFMQ5FM5wcVC-NkZxJu6bFfsKArxBE9eao
TELEGRAM_CHAT_ID=1540627035
PAYWAY_API_KEY=98e63c5d18f4c0515d02ee2cf7eed2a82d62a870
```

**Problem**: These credentials are committed to git. Anyone with repo access can:
- Send messages as your Telegram bot
- Make fraudulent PayWay transactions
- Access customer data

**Fix**:
1. Add `.env` to `.gitignore` immediately
2. Rotate ALL credentials (new bot token, new PayWay keys)
3. Use environment variables in production
4. Never commit secrets again

---

### 2. No Authentication on Stock Management
**Severity**: CRITICAL  
**File**: `server/src/routes/products.js` (line 26)

```javascript
router.patch('/:id/stock', (req, res) => {
  // NO AUTHENTICATION CHECK!
  const { size, quantity, action } = req.body
  Product.setStock(req.params.id, size, quantity)
})
```

**Problem**: Anyone can modify stock levels without authentication.

**Attack Scenario**:
```bash
# Attacker sets all stock to 0
curl -X PATCH http://yoursite.com/api/products/1/stock \
  -d '{"size": "M", "quantity": 0, "action": "set"}'
```

**Fix**: Add authentication middleware before this route.

---

### 3. Weak Payment Callback Validation
**Severity**: CRITICAL  
**File**: `server/src/routes/payment.js` (line 5)

```javascript
router.post('/callback', async (req, res) => {
  const { tran_id, status } = req.body
  if (status === '0') {
    // Mark as paid and decrease stock
  }
})
```

**Problem**: No signature verification. Attacker can forge callbacks.

**Attack Scenario**:
```bash
# Attacker marks their order as paid without paying
curl -X POST http://yoursite.com/api/payment/callback \
  -d '{"tran_id": "ALVIS-123", "status": "0"}'
```

**Fix**: Verify PayWay HMAC signature on callbacks.

---

### 4. Manual Payment Confirmation Endpoint
**Severity**: CRITICAL  
**File**: `server/src/routes/payment.js` (line 42)

```javascript
router.post('/manual-confirm', async (req, res) => {
  // NO AUTHENTICATION!
  const { orderId } = req.body
  Order.updatePaymentStatus(orderId, 'paid')
  Product.updateStock(...)
})
```

**Problem**: Anyone can confirm any payment without authentication.

**Fix**: Either remove this endpoint or add admin authentication.

---

### 5. Race Condition in Stock Management
**Severity**: HIGH  
**File**: `server/src/models/Product.js` (line 44)

```javascript
static updateStock(productId, size, quantity) {
  const stmt = db.prepare(`
    UPDATE product_sizes 
    SET stock = stock - ? 
    WHERE product_id = ? AND size = ? AND stock >= ?
  `)
  return stmt.run(quantity, productId, size, quantity)
}
```

**Problem**: Two simultaneous orders can both pass the stock check before either decrements.

**Scenario**:
- Product has 1 item in size M
- Order A checks: stock >= 1 ✓
- Order B checks: stock >= 1 ✓ (before A updates)
- Both orders succeed, stock becomes -1

**Fix**: Use database transactions:
```javascript
static updateStock(productId, size, quantity) {
  const transaction = db.transaction(() => {
    const current = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?').get(productId, size)
    if (current.stock < quantity) return false
    
    db.prepare('UPDATE product_sizes SET stock = stock - ? WHERE product_id = ? AND size = ?')
      .run(quantity, productId, size)
    return true
  })
  return transaction()
}
```

---

## 🟠 HIGH PRIORITY ISSUES

### 6. No Input Validation
**File**: `server/src/routes/orders.js`

Missing validation for:
- Email format
- Phone number format
- Quantity (could be negative or zero)
- Size (could be invalid)
- Customer name (could contain SQL injection attempts)

**Fix**: Add validation middleware using Joi or Zod.

---

### 7. No CORS Restrictions
**File**: `server/src/index.js` (line 11)

```javascript
app.use(cors()) // Allows ANY origin!
```

**Fix**:
```javascript
app.use(cors({ 
  origin: process.env.FRONTEND_URL || 'http://localhost:5175',
  credentials: true 
}))
```

---

### 8. N+1 Query Problem
**File**: `server/src/models/Product.js` (line 3)

```javascript
static getAll() {
  const products = db.prepare('SELECT * FROM products').all()
  return products.map(product => {
    const sizes = db.prepare('SELECT size, stock FROM product_sizes WHERE product_id = ?').all(product.id)
    return { ...product, sizes }
  })
}
```

**Problem**: 1 + N queries (1 for products, N for sizes).

**Fix**: Use JOIN:
```javascript
static getAll() {
  const rows = db.prepare(`
    SELECT p.*, ps.size, ps.stock 
    FROM products p 
    LEFT JOIN product_sizes ps ON p.id = ps.product_id
  `).all()
  
  // Group by product
  const productsMap = new Map()
  rows.forEach(row => {
    if (!productsMap.has(row.id)) {
      productsMap.set(row.id, { ...row, sizes: [] })
    }
    if (row.size) {
      productsMap.get(row.id).sizes.push({ size: row.size, stock: row.stock })
    }
  })
  return Array.from(productsMap.values())
}
```

---

## 🟡 MEDIUM PRIORITY ISSUES

### 9. No Database Constraints
Missing CHECK constraints on stock (can be negative).

### 10. No Logging Strategy
Only console.log, no structured logging for production.

### 11. No Rate Limiting
Vulnerable to brute force and DoS attacks.

### 12. Frontend Hardcoded API URL
`http://localhost:4000` hardcoded in frontend - won't work in production.

### 13. No Error Handling in Telegram Sends
If Telegram fails, order still confirmed but customer not notified.

---

## ✅ WHAT'S WORKING WELL

1. **Clean Architecture**: Proper MVC separation with models, routes, services
2. **Size-Based Inventory**: Correctly tracks stock per size
3. **Database Design**: Good schema with foreign keys and indexes
4. **Payment Integration**: PayWay integration is functional
5. **Order Flow**: Complete order → payment → invoice flow
6. **Real-time Stock**: Frontend polls for stock updates
7. **Professional Structure**: Well-organized codebase

---

## 📋 RECOMMENDED ACTION PLAN

### Phase 1: Security (Do This Week)
1. ✅ Remove `.env` from git, rotate credentials
2. ✅ Add authentication to admin endpoints
3. ✅ Validate payment callbacks with HMAC
4. ✅ Remove or secure manual payment endpoint
5. ✅ Add input validation on all endpoints
6. ✅ Fix race condition with transactions
7. ✅ Add CORS restrictions

### Phase 2: Stability (Next Week)
1. Add proper error handling
2. Implement logging (Winston/Pino)
3. Add rate limiting
4. Fix N+1 queries
5. Add database constraints
6. Implement order cancellation

### Phase 3: Features (After Security)
1. Build admin dashboard
2. Add customer order tracking
3. Implement email notifications
4. Add analytics
5. Migrate to PostgreSQL

---

## 🎯 VERDICT

**Can go to production?** ❌ NO - Critical security issues must be fixed first

**Estimated time to production-ready**: 1-2 weeks with security fixes

**Biggest risks**:
1. Exposed credentials
2. Unauthenticated stock management
3. Weak payment validation
4. Race conditions in inventory

**Recommendation**: Fix all CRITICAL issues before accepting real payments. The application has good bones but needs security hardening.

---

## 📞 NEXT STEPS

Would you like me to:
1. Fix the critical security issues now?
2. Build the admin dashboard with authentication?
3. Implement proper payment callback validation?
4. All of the above?

Let me know what you'd like to prioritize!
