# ALVIS E-Commerce Platform

A modern, full-stack e-commerce platform with customer authentication, shopping cart, and payment integration.

## 🌟 Features

### Customer Features
- **User Authentication**
  - Email/password registration and login
  - Google OAuth integration
  - Password reset functionality
  - JWT-based session management
  - Secure password hashing with bcrypt

- **Shopping Experience**
  - Browse product catalog with real-time stock updates
  - Add multiple items to cart
  - Persistent cart across sessions
  - Size and quantity selection
  - Stock validation

- **Checkout & Payment**
  - Multi-item checkout
  - Editable delivery information
  - PayWay payment integration (ABA Bank)
  - QR code payment
  - Order confirmation and invoice generation

- **Order Management**
  - View order history
  - Track order status
  - Email notifications

### Admin Features
- **Dashboard**
  - Real-time analytics
  - Revenue metrics
  - Order statistics
  - Top products and sizes

- **Order Management**
  - View and filter orders
  - Update order status
  - Cancel orders with stock restoration
  - Export orders to CSV
  - Bulk actions

- **Stock Management**
  - Real-time stock tracking
  - Bulk stock updates
  - Stock history
  - Low stock alerts
  - CSV import

- **Product Management**
  - Add/edit/delete products
  - Manage product images
  - Set prices and descriptions
  - Size-based inventory

- **Security & Audit**
  - Admin authentication
  - Rate limiting
  - Audit logs for all actions
  - IP address tracking

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- SQLite (included)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd alvis-ecommerce
```

2. **Install backend dependencies**
```bash
cd server
npm install
```

3. **Install frontend dependencies**
```bash
cd frontend
npm install
```

4. **Configure environment variables**
```bash
cd server
cp .env.example .env
# Edit .env with your configuration
```

5. **Initialize database**
```bash
cd server
node src/migrations/001-ecommerce-setup.js
node src/seed.js
node src/seed-admin.js
```

### Running the Application

1. **Start the backend server**
```bash
cd server
npm start
# Server runs on http://localhost:4000
```

2. **Start the frontend development server**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

3. **Access the application**
- Customer site: http://localhost:5173
- Admin dashboard: http://localhost:5173/admin

### Default Credentials

**Admin Account:**
- Username: `admin`
- Password: `Sya@112233`

## 📚 Documentation

### API Documentation
See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed API endpoints and usage.

### Environment Variables
See [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) for configuration options.

### User Guide
See [USER_GUIDE.md](./USER_GUIDE.md) for end-user instructions.

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React 18
- React Router for navigation
- Context API for state management
- Tailwind CSS for styling
- Vite for build tooling

**Backend:**
- Node.js with Express
- SQLite database
- JWT for authentication
- bcrypt for password hashing
- PayWay API integration

### Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── auth/        # Authentication modals
│   │   │   └── profile/     # Profile components
│   │   ├── admin/           # Admin dashboard
│   │   │   ├── pages/       # Admin pages
│   │   │   ├── components/  # Admin components
│   │   │   └── utils/       # Admin utilities
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Customer pages
│   │   └── utils/           # Utility functions
│   └── public/              # Static assets
│
├── server/
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── models/          # Data models
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Express middleware
│   │   ├── migrations/      # Database migrations
│   │   └── config/          # Configuration
│   └── database.sqlite      # SQLite database
│
└── docs/                    # Documentation
```

## 🔒 Security Features

- **Authentication**
  - JWT tokens with 24-hour expiration
  - Secure password hashing (bcrypt, 12 rounds)
  - Rate limiting (5 attempts per 15 minutes)
  - Token-based session management

- **Authorization**
  - Role-based access control (customer/admin)
  - Protected routes and endpoints
  - Admin-only operations

- **Data Protection**
  - Input validation on all endpoints
  - SQL injection prevention
  - XSS protection
  - CORS configuration

- **Audit Trail**
  - Admin action logging
  - IP address tracking
  - Timestamp tracking
  - Stock change history

## 🧪 Testing

### Run Backend Tests
```bash
cd server
node test-ecommerce-flow.js
```

### Test Coverage
- Authentication flows (register, login, logout)
- Order creation (single and multi-item)
- Stock validation
- Rate limiting
- Error handling
- Security features

## 📦 Deployment

### Production Checklist

1. **Environment Configuration**
   - [ ] Set `NODE_ENV=production`
   - [ ] Update `JWT_SECRET` with strong secret
   - [ ] Configure production database
   - [ ] Set up PayWay production credentials
   - [ ] Configure email service
   - [ ] Update `ALLOWED_ORIGINS`

2. **Database**
   - [ ] Migrate to PostgreSQL/MySQL
   - [ ] Run production migrations
   - [ ] Set up database backups
   - [ ] Configure connection pooling

3. **Security**
   - [ ] Enable HTTPS
   - [ ] Configure firewall rules
   - [ ] Set up rate limiting
   - [ ] Enable security headers
   - [ ] Configure CSP

4. **Monitoring**
   - [ ] Set up error tracking
   - [ ] Configure logging
   - [ ] Set up uptime monitoring
   - [ ] Configure alerts

5. **Performance**
   - [ ] Enable caching
   - [ ] Optimize images
   - [ ] Minify assets
   - [ ] Enable compression

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- PayWay by ABA Bank for payment processing
- React team for the amazing framework
- All contributors and testers

## 📞 Support

For support, email support@alvis.com or open an issue in the repository.

---

**Version:** 1.0.0  
**Last Updated:** March 23, 2026  
**Status:** Production Ready ✅
