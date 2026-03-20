# Testing Guide - Complete Workflow

## 🚀 Servers Status

✅ **Backend Server:** http://localhost:4000
✅ **Frontend Server:** http://localhost:5174
✅ **Admin Dashboard:** http://localhost:5174/admin/login

---

## 📋 TESTING WORKFLOW

### Test 1: Customer Order Flow

**Step 1: Visit the Store**
1. Open http://localhost:5174 in your browser
2. You should see the product catalog
3. Verify products are displaying with stock levels

**Step 2: Create an Order**
1. Click on any product
2. Fill in the checkout form:
   - Full Name: `John Doe`
   - Email: `john@example.com`
   - Phone: `+855 12345678`
   - Address: `123 Main St, Phnom Penh`
   - Size: Select any size (S, M, L, XL)
   - Quantity: `2`
3. Choose "Order" or "Pre-order"
4. Click "Submit Order"

**Step 3: Payment**
1. You should see a payment modal with QR code
2. Click "I've Paid (Test Mode)" button
3. You should see success message: "Payment confirmed! Invoice sent to Telegram."

**Step 4: Verify Results**
1. Check your Telegram chat - you should receive an invoice
2. Go to admin dashboard to verify order was created

---

### Test 2: Admin Dashboard

**Step 1: Login**
1. Open http://localhost:5174/admin/login
2. Enter credentials:
   - Username: `admin`
   - Password: `admin123`
3. Click "Sign In"
4. You should be redirected to Dashboard

**Step 2: Dashboard Page**
1. You should see:
   - Total Revenue
   - This Month Revenue
   - This Week Revenue
   - Today Revenue
   - Order Status breakdown
   - Top Sizes
   - Top Products
   - Recent Orders table

**Step 3: Orders Page**
1. Click "Orders" in sidebar
2. You should see the order you just created
3. Try filtering by status (All, Pending, Confirmed, etc.)
4. Verify order details are correct

**Step 4: Stock Page**
1. Click "Stock" in sidebar
2. You should see all products with stock levels
3. Try editing stock for a size:
   - Click on the stock number
   - Enter new quantity
   - Click "Save"
   - Verify it updates

**Step 5: Analytics Page**
1. Click "Analytics" in sidebar
2. You should see:
   - Revenue metrics
   - Order status distribution
   - Top sizes
   - Top selling products

**Step 6: Logout**
1. Click "Logout" button
2. You should be redirected to login page

---

## 🧪 DETAILED TEST CASES

### Test Case 1: Stock Tracking
**Objective:** Verify stock decreases after order

1. Note current stock for Size M
2. Create order with Size M, Quantity 3
3. Complete payment
4. Go to admin Stock page
5. **Expected:** Stock for Size M decreased by 3

### Test Case 2: Multiple Orders
**Objective:** Verify multiple orders work correctly

1. Create Order 1: Size S, Qty 2
2. Create Order 2: Size M, Qty 1
3. Create Order 3: Size L, Qty 3
4. Go to admin Orders page
5. **Expected:** All 3 orders visible with correct details

### Test Case 3: Order Filtering
**Objective:** Verify order filtering works

1. Create multiple orders
2. Go to admin Orders page
3. Click "Confirmed" filter
4. **Expected:** Only confirmed orders shown
5. Click "Pending" filter
6. **Expected:** Only pending orders shown

### Test Case 4: Stock Editing
**Objective:** Verify admin can edit stock

1. Go to admin Stock page
2. Click on stock number for Size XL
3. Change to 50
4. Click "Save"
5. **Expected:** Stock updated to 50
6. Refresh page
7. **Expected:** Stock still shows 50

### Test Case 5: Telegram Notification
**Objective:** Verify Telegram receives order notifications

1. Create order with all details
2. Complete payment
3. Check Telegram chat
4. **Expected:** Invoice message received with:
   - Order ID
   - Product name and color
   - Size and quantity
   - Total amount
   - Customer info
   - Status: PAID

### Test Case 6: Form Validation
**Objective:** Verify form validation works

1. Try to submit order without filling name
2. **Expected:** Error message shown
3. Try to submit with invalid email
4. **Expected:** Error message shown
5. Try to submit without selecting size
6. **Expected:** Error message shown

### Test Case 7: Real-time Stock Updates
**Objective:** Verify stock updates in real-time

1. Open store in two browser windows
2. In Window 1: Create order with Size S
3. In Window 2: Watch stock for Size S
4. **Expected:** Stock decreases within 5 seconds

### Test Case 8: Admin Authentication
**Objective:** Verify JWT authentication works

1. Login to admin dashboard
2. Open browser DevTools → Application → Cookies
3. **Expected:** See `adminToken` cookie
4. Try to access /admin/dashboard without login
5. **Expected:** Redirected to login page
6. Logout
7. **Expected:** Token removed, redirected to login

---

## ✅ EXPECTED RESULTS

### Customer Store
- ✅ Products display with stock levels
- ✅ Checkout form validates input
- ✅ Payment QR code generates
- ✅ Manual payment confirmation works
- ✅ Success message appears
- ✅ Stock decreases after payment

### Admin Dashboard
- ✅ Login works with admin/admin123
- ✅ Dashboard shows analytics
- ✅ Orders page shows all orders
- ✅ Stock page shows all products
- ✅ Stock can be edited
- ✅ Analytics page shows metrics
- ✅ Logout works

### Telegram
- ✅ Invoice received after payment
- ✅ Contains all order details
- ✅ Shows correct amount and status

### Database
- ✅ Orders saved correctly
- ✅ Stock updated correctly
- ✅ Admin actions logged

---

## 🐛 TROUBLESHOOTING

### Issue: "Failed to fetch" error
**Solution:** 
- Check backend is running: http://localhost:4000
- Check CORS is configured
- Check browser console for details

### Issue: Stock not updating
**Solution:**
- Refresh the page
- Check backend logs for errors
- Verify database is working

### Issue: Telegram not receiving messages
**Solution:**
- Check TELEGRAM_BOT_TOKEN in .env
- Check TELEGRAM_CHAT_ID in .env
- Verify bot is in the chat
- Check server logs for errors

### Issue: Admin login fails
**Solution:**
- Verify credentials: admin / admin123
- Check JWT_SECRET is set in .env
- Clear browser cookies and try again
- Check server logs for errors

### Issue: Payment QR not showing
**Solution:**
- Check PayWay credentials in .env
- Check PAYWAY_ENV is set to "sandbox"
- Check server logs for PayWay errors
- Verify internet connection

---

## 📊 TESTING CHECKLIST

### Frontend Testing
- [ ] Store page loads
- [ ] Products display correctly
- [ ] Stock levels show
- [ ] Checkout modal opens
- [ ] Form validation works
- [ ] Payment modal shows QR
- [ ] Manual payment works
- [ ] Success message appears

### Admin Testing
- [ ] Login page loads
- [ ] Login works with correct credentials
- [ ] Dashboard displays analytics
- [ ] Orders page shows orders
- [ ] Stock page shows products
- [ ] Stock can be edited
- [ ] Analytics page displays data
- [ ] Logout works

### Integration Testing
- [ ] Order created successfully
- [ ] Stock decreased after order
- [ ] Telegram notification received
- [ ] Admin can see order
- [ ] Admin can edit stock
- [ ] Multiple orders work
- [ ] Filtering works
- [ ] Real-time updates work

### Security Testing
- [ ] Admin token required for protected routes
- [ ] Invalid token rejected
- [ ] Rate limiting on login
- [ ] Password hashing works
- [ ] CORS configured correctly

---

## 🎯 SUCCESS CRITERIA

**All tests pass when:**
1. ✅ Customer can create orders
2. ✅ Payments are processed
3. ✅ Stock is updated correctly
4. ✅ Admin can manage orders and stock
5. ✅ Telegram receives notifications
6. ✅ No errors in console or server logs
7. ✅ All forms validate correctly
8. ✅ Authentication works securely

---

## 📞 QUICK COMMANDS

**Start Backend:**
```bash
cd server && npm start
```

**Start Frontend:**
```bash
cd frontend && npm run dev
```

**View Backend Logs:**
```bash
# Terminal running backend server
```

**View Frontend Logs:**
```bash
# Browser DevTools Console
```

**Test API Endpoint:**
```bash
curl http://localhost:4000/health
```

**Check Database:**
```bash
# SQLite database at server/database.sqlite
```

---

## 🎉 READY TO TEST!

All systems are operational. Follow the testing workflow above to verify everything works correctly.

**Good luck with testing! 🚀**
