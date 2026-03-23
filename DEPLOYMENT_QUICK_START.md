# Quick Deployment Guide

This is a condensed version of the full deployment guide. For detailed instructions, see `DEPLOYMENT_DEMO.md`.

## ✅ Pre-Deployment Checklist

Your frontend is already configured with:
- ✅ Environment variable support (`VITE_API_URL`)
- ✅ API configuration utility (`frontend/src/config/api.js`)
- ✅ All components updated to use dynamic API URLs
- ✅ Production environment file (`.env.production`)

## 🚀 Quick Deploy Steps

### 1. Deploy Backend (Railway - Recommended)

```bash
# Go to https://railway.app
# Sign up with GitHub
# Click "New Project" → "Deploy from GitHub repo"
# Select your repository
# Set root directory: server
```

**Add these environment variables in Railway:**
```env
PORT=4000
NODE_ENV=production
JWT_SECRET=demo-secret-change-after-bank-approval-abc123xyz789
PAYWAY_ENV=sandbox
PAYWAY_TEST_MODE=true
PAYWAY_MERCHANT_ID=ec474424
PAYWAY_API_KEY=98e63c5d18f4c0515d02ee2cf7eed2a82d62a870
ALLOWED_ORIGINS=https://your-app.vercel.app
```

**Get your Railway URL:** `https://your-app.up.railway.app`

### 2. Update Frontend Environment

Edit `frontend/.env.production`:
```env
VITE_API_URL=https://your-app.up.railway.app
```

### 3. Deploy Frontend (Vercel)

```bash
# Go to https://vercel.com
# Sign up with GitHub
# Click "New Project" → Import your repository
# Configure:
#   - Framework: Vite
#   - Root Directory: frontend
#   - Build Command: npm run build
#   - Output Directory: dist
```

**Add environment variable in Vercel:**
```
VITE_API_URL=https://your-app.up.railway.app
```

**Get your Vercel URL:** `https://your-app.vercel.app`

### 4. Update Backend CORS

Go back to Railway and update:
```env
ALLOWED_ORIGINS=https://your-app.vercel.app
```

### 5. Initialize Database

Using Railway CLI:
```bash
npm install -g @railway/cli
railway login
railway link
railway run node src/migrations/001-ecommerce-setup.js
railway run node src/seed.js
railway run node src/seed-admin.js
```

Or use Railway's web terminal in the dashboard.

### 6. Test Your Demo

Visit: `https://your-app.vercel.app`

**Admin Login:**
- URL: `https://your-app.vercel.app/admin`
- Username: `admin`
- Password: `Sya@112233`

**Customer Flow:**
- Register a new account
- Browse products
- Add to cart
- Checkout
- See PayWay QR code (sandbox)

## 🔧 How It Works

The frontend automatically uses the correct API URL:

**Development (localhost):**
```javascript
// Uses http://localhost:4000
npm run dev
```

**Production (Vercel):**
```javascript
// Uses VITE_API_URL from environment
npm run build
```

All API calls use the `apiUrl()` helper from `frontend/src/config/api.js`:
```javascript
import { apiUrl } from './config/api'

fetch(apiUrl('/api/products'))  // Automatically uses correct URL
```

## 📋 For Bank Review

Show them:
1. Live demo URL
2. Complete checkout flow
3. PayWay QR code generation
4. Admin dashboard
5. Order management

Provide:
- Technical documentation (API_DOCUMENTATION.md)
- Business registration documents
- Integration plan

## 🐛 Quick Troubleshooting

**Frontend can't connect to backend:**
- Check `VITE_API_URL` in Vercel settings
- Verify CORS in Railway includes your Vercel URL
- Check browser console for errors

**Backend not responding:**
- Check Railway logs
- Verify environment variables are set
- Test API endpoint directly

**Database empty:**
- Run migrations and seed scripts
- Check Railway terminal for errors

## 📞 Support

- Railway: https://railway.app/help
- Vercel: https://vercel.com/support
- Full guide: See `DEPLOYMENT_DEMO.md`

---

**Total Time:** 30-45 minutes  
**Cost:** $0 (free tiers)  
**Status:** ✅ Ready to deploy
