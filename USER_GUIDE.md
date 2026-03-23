# ALVIS E-Commerce User Guide

Welcome to ALVIS! This guide will help you navigate and use all features of the platform.

## Table of Contents
- [Getting Started](#getting-started)
- [Customer Guide](#customer-guide)
- [Admin Guide](#admin-guide)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)

---

## Getting Started

### Accessing the Platform

**Customer Store:**
- URL: http://localhost:5173 (development)
- Browse products, create account, and shop

**Admin Dashboard:**
- URL: http://localhost:5173/admin
- Manage orders, stock, and analytics
- Default credentials: username `admin`, password `Sya@112233`

---

## Customer Guide

### 1. Creating an Account

1. Click **"Login / Sign Up"** in the top navigation bar
2. Click **"Sign up"** at the bottom of the login modal
3. Fill in your information:
   - Full Name
   - Email address
   - Phone number
   - Delivery address
   - Password (minimum 8 characters)
   - Confirm password
4. Click **"Sign Up"**
5. You'll be automatically logged in

**Password Requirements:**
- Minimum 8 characters
- Mix of uppercase and lowercase letters recommended
- Include numbers and special characters for stronger security

**Alternative:** You can also sign up with Google OAuth for faster registration.

---

### 2. Logging In

1. Click **"Login / Sign Up"** in the navigation bar
2. Enter your email and password
3. (Optional) Check **"Remember me"** to save your email
4. Click **"Log In"**

**Forgot Password?**
1. Click **"Forgot Password?"** on the login modal
2. Enter your email address
3. Check your email for a reset link
4. Click the link and enter your new password

---

### 3. Browsing Products

**Product Collection:**
- View all available products on the home page
- Each product shows:
  - Product image
  - Name and color
  - Price
  - Stock availability
  - "Add to Cart" button

**Product Information:**
- Hover over products for more details
- Stock indicator shows remaining quantity
- "Sold Out" badge appears when out of stock

---

### 4. Adding Items to Cart

1. Click **"Add to Cart"** on any product
2. A modal will appear with options:
   - **Size:** Select from S, M, L, XL
   - **Quantity:** Choose how many you want
   - **Stock:** See available stock for selected size
3. Click **"Add to Cart"** to confirm
4. Success message appears
5. Cart icon updates with item count

**Tips:**
- Check stock availability before selecting quantity
- You can add the same product multiple times with different sizes
- Cart is saved automatically (persists across sessions)

---

### 5. Managing Your Cart

**View Cart:**
1. Click the **cart icon** in the navigation bar
2. See all items in your cart with:
   - Product image and details
   - Size and quantity
   - Price per item
   - Subtotal
   - Total amount

**Modify Cart:**
- **Change Quantity:** Click + or - buttons
- **Remove Item:** Click the remove/trash icon
- **Continue Shopping:** Click "Continue Shopping" to close cart

**Empty Cart:**
- If cart is empty, you'll see a message
- Click "Start Shopping" to browse products

---

### 6. Checkout Process

1. **Review Cart:**
   - Click cart icon to view items
   - Verify quantities and sizes
   - Check total amount

2. **Proceed to Checkout:**
   - Click **"Proceed to Checkout"**
   - If not logged in, you'll be prompted to log in or register

3. **Review Delivery Information:**
   - Your saved address appears automatically
   - Click **"Edit"** to update:
     - Name
     - Email
     - Phone
     - Delivery address
   - Click **"Save Changes"** when done

4. **Review Order:**
   - Check all items and quantities
   - Verify delivery information
   - Review total amount

5. **Confirm & Pay:**
   - Click **"Confirm & Pay"**
   - Payment modal appears with QR code

---

### 7. Payment

**PayWay QR Code Payment:**
1. Open your banking app (ABA Mobile, etc.)
2. Scan the QR code displayed
3. Confirm payment in your banking app
4. Wait for confirmation

**After Payment:**
- Order status updates automatically
- Invoice is generated
- Confirmation email sent (if configured)
- Cart is cleared
- You can view order in your order history

**Test Mode:**
- In development, test QR codes are used
- Click "I've Paid" to simulate payment
- No real money is charged

---

### 8. Order History

**View Your Orders:**
1. Click your name in the navigation bar
2. Select **"Order History"**
3. See all your past orders with:
   - Order ID
   - Date
   - Items
   - Total amount
   - Status
   - Payment status

**Order Status:**
- **Pending:** Order created, awaiting payment
- **Confirmed:** Payment received, processing
- **Shipped:** Order dispatched
- **Delivered:** Order completed
- **Cancelled:** Order cancelled

---

### 9. Profile Management

**View Profile:**
1. Click your name in the navigation bar
2. Select **"Profile"**

**Edit Profile:**
1. Click **"Edit Profile"**
2. Update your information:
   - Name
   - Phone
   - Address
3. Click **"Save Changes"**

**Change Password:**
1. Go to Profile page
2. Click **"Change Password"**
3. Enter current password
4. Enter new password
5. Confirm new password
6. Click **"Change Password"**

**Unlink Google Account:**
- If you signed up with Google, you can unlink it
- You'll need to set a password to continue using email login

---

### 10. Logging Out

1. Click your name in the navigation bar
2. Click **"Logout"**
3. You'll be logged out and redirected to home page

---

## Admin Guide

### 1. Admin Login

1. Go to http://localhost:5173/admin
2. Enter admin credentials:
   - Username: `admin`
   - Password: `Sya@112233`
3. Click **"Login"**

**Security:**
- Change default password immediately
- Use strong password (12+ characters)
- Don't share admin credentials

---

### 2. Dashboard Overview

**Key Metrics:**
- **Total Revenue:** All-time revenue
- **Today's Revenue:** Revenue for current day
- **Total Orders:** Number of orders
- **Pending Orders:** Orders awaiting confirmation

**Charts:**
- **Revenue Trend:** 30-day revenue chart
- **Order Status:** Distribution by status
- **Top Products:** Best-selling items
- **Recent Orders:** Latest 10 orders

**Real-Time Updates:**
- Dashboard updates automatically
- New orders appear immediately
- Stock changes reflect instantly

---

### 3. Order Management

**View Orders:**
1. Click **"Orders"** in sidebar
2. See all orders in table format

**Filter Orders:**
- **Status:** Filter by pending, confirmed, shipped, etc.
- **Date Range:** Select start and end dates
- **Search:** Search by order ID, customer name, or product
- **Product:** Filter by specific product

**Order Actions:**
- **View Details:** Click on order row
- **Update Status:** Change order status
- **Cancel Order:** Cancel and restore stock
- **Export:** Download filtered orders as CSV

**Bulk Actions:**
1. Select multiple orders (checkboxes)
2. Choose action:
   - Confirm selected orders
   - Cancel selected orders
   - Export selected orders
3. Confirm action

**Order Details Modal:**
- Customer information
- Order items with quantities
- Total amount
- Payment status
- Order history/timeline

---

### 4. Stock Management

**View Stock:**
1. Click **"Stock"** in sidebar
2. See all products with stock levels

**Stock Indicators:**
- **Green:** Stock > 10 units (healthy)
- **Yellow:** Stock 3-10 units (low)
- **Red:** Stock < 3 units (critical)
- **Gray:** Out of stock

**Update Stock:**
1. Click on product
2. Edit stock for each size
3. Enter reason for change
4. Click **"Save"**

**Bulk Stock Update:**
1. Click **"Import CSV"**
2. Upload CSV file with format:
   ```
   product_name,size,quantity
   Human Artistic Tee,M,20
   Human Artistic Tee,L,15
   ```
3. Review preview
4. Click **"Confirm Import"**

**Stock History:**
- View all stock changes
- See who made changes
- Track reasons for adjustments
- Filter by product or date

---

### 5. Product Management

**View Products:**
1. Click **"Products"** in sidebar
2. See all products with details

**Add New Product:**
1. Click **"New Product"**
2. Fill in details:
   - Product name
   - Color
   - Price
   - Image URL
   - Description
   - Stock for each size (S, M, L, XL)
3. Click **"Create Product"**

**Edit Product:**
1. Click **"Edit"** on product row
2. Update any field
3. Click **"Update Product"**

**Delete Product:**
1. Click **"Delete"** on product row
2. Confirm deletion
3. Product and all stock records removed

**Product Images:**
- Use full URLs for images
- Recommended size: 800x800px
- Supported formats: JPG, PNG, WebP

---

### 6. Customer Management

**View Customers:**
1. Click **"Customers"** in sidebar
2. See all registered customers

**Customer Information:**
- Name and email
- Phone and address
- Registration date
- Last login
- Total orders
- Total spent

**Customer Actions:**
- View order history
- Send email (if configured)
- Update customer status

---

### 7. Analytics

**View Analytics:**
1. Click **"Analytics"** in sidebar
2. Select time period:
   - 7 days
   - 30 days
   - 90 days
   - 1 year

**Revenue Analytics:**
- Total revenue for period
- Revenue trend chart
- Average order value
- Revenue by product

**Order Analytics:**
- Total orders
- Orders by status
- Order completion rate
- Average processing time

**Product Analytics:**
- Top selling products
- Revenue by product
- Quantity sold by size
- Product performance trends

**Export Analytics:**
- Click export button on any chart
- Download as CSV or image
- Include date range in filename

---

### 8. Audit Logs

**View Audit Logs:**
1. Click **"Audit Logs"** in sidebar
2. See all admin actions

**Log Information:**
- Admin username
- Action performed
- Resource affected
- Timestamp
- IP address
- Additional details

**Filter Logs:**
- By admin user
- By action type
- By date range
- By resource

---

### 9. Settings

**Access Settings:**
1. Click settings icon in header
2. Configure preferences

**Available Settings:**
- **Theme:** Light or dark mode
- **Page Size:** Items per page in tables
- **Real-Time Updates:** Enable/disable auto-refresh
- **Notifications:** Configure notification preferences

**Save Settings:**
- Settings save automatically
- Persist across sessions
- Reset to defaults option available

---

### 10. Admin Best Practices

**Security:**
- Change default password immediately
- Use strong, unique password
- Log out when finished
- Don't share credentials
- Review audit logs regularly

**Order Management:**
- Process orders promptly
- Update status as orders progress
- Communicate with customers
- Handle cancellations quickly

**Stock Management:**
- Monitor low stock alerts
- Restock before running out
- Keep stock history updated
- Regular inventory audits

**Data Management:**
- Export data regularly for backups
- Review analytics weekly
- Monitor customer feedback
- Track product performance

---

## Troubleshooting

### Can't Log In
**Customer:**
- Verify email and password are correct
- Check if caps lock is on
- Try password reset if forgotten
- Clear browser cache and cookies

**Admin:**
- Verify username and password
- Check for rate limiting (5 attempts per 15 min)
- Wait 15 minutes if locked out
- Contact system administrator

### Cart Issues
**Items Not Saving:**
- Enable browser cookies
- Check localStorage is enabled
- Clear browser cache
- Try different browser

**Can't Add to Cart:**
- Check if item is in stock
- Verify size is selected
- Check quantity doesn't exceed stock
- Refresh page and try again

### Checkout Problems
**Can't Proceed to Checkout:**
- Ensure you're logged in
- Verify cart has items
- Check delivery information is complete
- Try logging out and back in

**Payment Not Working:**
- Verify QR code is displayed
- Check internet connection
- Try different banking app
- Contact support if issue persists

### Admin Dashboard Issues
**Data Not Loading:**
- Check internet connection
- Refresh page
- Clear browser cache
- Check server is running

**Can't Update Orders/Stock:**
- Verify you're logged in as admin
- Check token hasn't expired
- Try logging out and back in
- Check server logs for errors

---

## FAQ

### General

**Q: Is my data secure?**
A: Yes, we use industry-standard security:
- Passwords are hashed with bcrypt
- JWT tokens for authentication
- HTTPS in production
- Regular security audits

**Q: Can I cancel an order?**
A: Yes, contact admin or cancel through your order history (if enabled). Refund policies apply.

**Q: How long does shipping take?**
A: Shipping times vary by location. Check order status for updates.

### Account

**Q: Can I change my email?**
A: Currently, email cannot be changed. Contact support for assistance.

**Q: What if I forget my password?**
A: Click "Forgot Password" on login page and follow instructions.

**Q: Can I delete my account?**
A: Contact support to request account deletion.

### Orders

**Q: Can I modify an order after placing it?**
A: Contact admin immediately. Changes may be possible if order hasn't been processed.

**Q: What payment methods are accepted?**
A: Currently, we accept PayWay QR code payments (ABA Bank and partners).

**Q: Will I receive an order confirmation?**
A: Yes, if email is configured, you'll receive confirmation and updates.

### Products

**Q: When will out-of-stock items be available?**
A: Check product page for restock notifications or contact support.

**Q: Are prices in USD?**
A: Yes, all prices are in USD unless otherwise specified.

**Q: Can I request a custom size?**
A: Contact support for custom size requests.

### Admin

**Q: How do I add more admin users?**
A: Currently, only one admin account is supported. Contact developer for multi-admin setup.

**Q: Can I customize the dashboard?**
A: Some customization is available in settings. Contact developer for advanced customization.

**Q: How often should I backup data?**
A: Export data weekly at minimum. Set up automated backups for production.

---

## Support

### Contact Information
- **Email:** support@alvis.com
- **Phone:** +1 (555) 000-0000
- **Hours:** Monday-Friday, 9 AM - 5 PM

### Resources
- **Documentation:** See README.md and API_DOCUMENTATION.md
- **Video Tutorials:** Coming soon
- **Community Forum:** Coming soon

### Reporting Issues
1. Check this guide and FAQ first
2. Try troubleshooting steps
3. Contact support with:
   - Description of issue
   - Steps to reproduce
   - Screenshots if applicable
   - Browser and device information

---

**Version:** 1.0.0  
**Last Updated:** March 23, 2026  
**Need Help?** Contact support@alvis.com
