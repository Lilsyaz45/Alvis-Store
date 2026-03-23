# Demo Deployment Guide for Bank Review

This guide will help you deploy a demo version of ALVIS E-Commerce to Vercel for bank review to obtain PayWay production credentials.

## Overview

**Demo Setup:**
- Frontend: Vercel
- Backend: Railway (recommended) or Render
- Database: SQLite (temporary for demo)
- PayWay: Sandbox mode with test credentials
- Purpose: Bank review and credential approval

**✅ Frontend is now configured to use environment variables for API URLs**

## Prerequisites

Before deploying, ensure you have:
- GitHub account with your repository
- Vercel account (free tier)
- Railway or Render account (free tier)
- All code committed and pushed to GitHub

## Option 1: Deploy Backend to Railway (Recommended)

### Step 1: Deploy Backend to Railway

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your repository
   - Select the repository

3. **Configure Railway**
   - Railway will auto-detect Node.js
   - Set root directory to `server`
   - Or add `railway.json` to server folder:
   ```json
   {
     "$schema": "https://railway.app/railway.schema.json",
     "build": {
       "builder": "NIXPACKS"
     },
     "deploy": {
       "startCommand": "npm start",
       "restartPolicyType": "ON_FAILURE",
       "restartPolicyMaxRetries": 10
     }
   }
   ```

4. **Add Environment Variables in Railway**
   ```
   PORT=4000
   NODE_ENV=production
   
   # JWT (generate new one)
   JWT_SECRET=demo-secret-change-after-bank-approval-abc123xyz789
   
   # PayWay Sandbox
   PAYWAY_ENV=sandbox
   PAYWAY_TEST_MODE=true
   PAYWAY_MERCHANT_ID=ec474424
   PAYWAY_API_KEY=98e63c5d18f4c0515d02ee2cf7eed2a82d62a870
   
   # CORS (will update after frontend deploy)
   ALLOWED_ORIGINS=http://localhost:5173,https://your-app.vercel.app
   
   # Email (optional for demo)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   EMAIL_FROM=noreply@alvis.com
   ADMIN_EMAIL=admin@alvis.com
   
   # Telegram (optional)
   TELEGRAM_BOT_TOKEN=your-bot-token
   TELEGRAM_CHAT_ID=your-chat-id
   ```

5. **Deploy**
   - Railway will automatically deploy
   - Get your backend URL: `https://your-app.up.railway.app`
   - Test: `https://your-app.up.railway.app/api/products`

### Step 2: Deploy Frontend to Vercel

**✅ Frontend is already configured to use environment variables!**

The frontend now uses `VITE_API_URL` environment variable for all API calls. In development, it falls back to `http://localhost:4000`.

1. **Update Production Environment File**
   
   Edit `frontend/.env.production` with your Railway backend URL:
   ```env
   VITE_API_URL=https://your-app.up.railway.app
   ```

2. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub

3. **Deploy Frontend**
   - Click "New Project"
   - Import your repository
   - Configure:
     - Framework Preset: Vite
     - Root Directory: `frontend`
     - Build Command: `npm run build`
     - Output Directory: `dist`
   - Add Environment Variable:
     ```
     VITE_API_URL=https://your-app.up.railway.app
     ```
   - Click "Deploy"

4. **Get Frontend URL**
   - Vercel will give you: `https://your-app.vercel.app`

5. **Update Backend CORS**
   - Go back to Railway
   - Update `ALLOWED_ORIGINS`:
     ```
     ALLOWED_ORIGINS=https://your-app.vercel.app
     ```
   - Railway will auto-redeploy

### Step 3: Initialize Database

1. **SSH into Railway (or use Railway CLI)**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login
   railway login
   
   # Link to your project
   railway link
   
   # Run migrations
   railway run node src/migrations/001-ecommerce-setup.js
   railway run node src/seed.js
   railway run node src/seed-admin.js
   ```

2. **Or use Railway's built-in terminal**
   - Go to Railway dashboard
   - Click on your service
   - Open "Terminal" tab
   - Run:
     ```bash
     node src/migrations/001-ecommerce-setup.js
     node src/seed.js
     node src/seed-admin.js
     ```

### Step 4: Test Demo

1. **Visit your frontend URL**
   - `https://your-app.vercel.app`

2. **Test customer flow:**
   - Register account
   - Browse products
   - Add to cart
   - Checkout
   - See PayWay QR (sandbox mode)

3. **Test admin dashboard:**
   - Go to `https://your-app.vercel.app/admin`
   - Login: username `admin`, password `Sya@112233`
   - View dashboard, orders, stock

4. **Verify everything works**
   - All pages load
   - No console errors
   - Payment flow shows QR code
   - Admin dashboard accessible

---

## Option 2: Deploy Backend to Render

### Step 1: Deploy to Render

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +"
   - Select "Web Service"
   - Connect repository
   - Configure:
     - Name: `alvis-backend`
     - Root Directory: `server`
     - Environment: `Node`
     - Build Command: `npm install`
     - Start Command: `npm start`
     - Plan: Free

3. **Add Environment Variables**
   (Same as Railway above)

4. **Deploy**
   - Render will deploy automatically
   - Get URL: `https://alvis-backend.onrender.com`

### Step 2: Deploy Frontend to Vercel
(Same as Option 1, Step 2 - just use your Render URL instead)

---

## Configuration Files Created

The following files have been created/updated for deployment:

1. **`frontend/.env.production`** - Production environment variables
2. **`frontend/src/config/api.js`** - API configuration utility
3. **All frontend components** - Updated to use `apiUrl()` helper

### How It Works

```javascript
// frontend/src/config/api.js
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export const apiUrl = (path) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}
```

**Development:** Uses `http://localhost:4000`  
**Production:** Uses `VITE_API_URL` from environment variable

---

## For Bank Review

### What to Show the Bank

1. **Live Demo URL**
   - Frontend: `https://your-app.vercel.app`
   - Admin: `https://your-app.vercel.app/admin`

2. **Demo Credentials**
   ```
   Admin Login:
   - Username: admin
   - Password: Sya@112233
   
   Test Customer:
   - Register any email/password
   ```

3. **Payment Flow**
   - Show complete checkout process
   - Demonstrate PayWay QR code generation
   - Explain sandbox vs production mode

4. **Technical Details**
   - Show API integration
   - Demonstrate order management
   - Show stock management
   - Explain security features

### Documents to Provide

1. **Technical Documentation**
   - API_DOCUMENTATION.md
   - README.md
   - Architecture diagram

2. **Business Information**
   - Business registration
   - Tax ID
   - Bank account details
   - Contact information

3. **Integration Plan**
   - Current: Sandbox mode
   - Needed: Production credentials
   - Timeline: After approval
   - Support contact

### What Bank Will Review

- ✅ Complete checkout flow
- ✅ PayWay API integration
- ✅ QR code generation
- ✅ Order management
- ✅ Security measures
- ✅ Error handling
- ✅ User experience

---

## After Bank Approval

Once you receive production credentials:

1. **Update Environment Variables**
   ```env
   PAYWAY_ENV=production
   PAYWAY_TEST_MODE=false
   PAYWAY_MERCHANT_ID=<production-id>
   PAYWAY_API_KEY=<production-key>
   ```

2. **Redeploy**
   - Railway/Render will auto-redeploy
   - Test with real payment

3. **Migrate Database**
   - Set up PostgreSQL
   - Migrate data
   - Update connection string

4. **Full Production Setup**
   - Custom domain
   - SSL certificate (automatic on Vercel)
   - Email service
   - Monitoring
   - Backups

---

## Troubleshooting

### Backend not connecting
- Check Railway/Render logs
- Verify environment variables
- Check CORS settings
- Test API endpoint directly

### Frontend errors
- Check browser console
- Verify `VITE_API_URL` is set correctly in Vercel
- Check CORS configuration
- Clear browser cache
- Verify API URL doesn't have trailing slash

### Database issues
- Verify migrations ran
- Check seed data loaded
- Test database connection
- Check file permissions (SQLite)

### PayWay not working
- Verify sandbox credentials
- Check test mode is enabled
- Review API logs
- Test with curl

### Environment Variable Issues
- Vercel: Environment variables must be set in project settings
- Railway: Use Railway dashboard or CLI to set variables
- Frontend: Must rebuild after changing `VITE_API_URL`
- Backend: Restart service after changing variables

---

## Cost Estimate (Demo)

**Free Tier:**
- Vercel: Free (hobby plan)
- Railway: Free ($5 credit/month)
- Render: Free (with limitations)

**Total: $0/month for demo**

**Note:** Free tiers have limitations:
- Railway: 500 hours/month
- Render: Sleeps after 15 min inactivity
- Vercel: 100GB bandwidth

For production, upgrade to paid plans.

---

## Quick Commands

### Deploy Backend to Railway
```bash
# Install CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### Deploy Frontend to Vercel
```bash
# Install CLI
npm i -g vercel

# Deploy
cd frontend
vercel
```

### Update Environment Variables
```bash
# Railway
railway variables set VITE_API_URL=https://your-backend.up.railway.app

# Vercel
vercel env add VITE_API_URL
```

### Test API Configuration Locally
```bash
# Development (uses localhost)
cd frontend
npm run dev

# Production build (uses VITE_API_URL)
npm run build
npm run preview
```

---

## Deployment Checklist

Before deploying:
- [ ] All code committed and pushed to GitHub
- [ ] Backend environment variables prepared
- [ ] Frontend `.env.production` updated with backend URL
- [ ] Admin password is `Sya@112233`
- [ ] PayWay sandbox credentials configured
- [ ] CORS origins include frontend URL

After deploying backend:
- [ ] Backend URL is accessible
- [ ] API endpoints return data
- [ ] Database migrations ran successfully
- [ ] Seed data loaded

After deploying frontend:
- [ ] Frontend loads without errors
- [ ] API calls work (check Network tab)
- [ ] Products display correctly
- [ ] Checkout flow works
- [ ] Admin dashboard accessible

---

## Support

**Railway:** https://railway.app/help  
**Vercel:** https://vercel.com/support  
**Render:** https://render.com/docs

**For deployment issues, contact:**
- Email: support@alvis.com
- Check logs in Railway/Render dashboard
- Review Vercel deployment logs

---

**Demo Deployment Status:** ✅ Ready to deploy  
**Configuration Status:** ✅ Complete  
**Estimated Time:** 30-45 minutes  
**Difficulty:** Easy (guided process)

**Good luck with your bank review!** 🚀
