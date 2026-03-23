# Environment Variables

This document describes all environment variables used in the ALVIS E-Commerce Platform.

## Server Configuration

### PORT
- **Description:** Port number for the Express server
- **Default:** `4000`
- **Example:** `PORT=4000`
- **Required:** No

---

## Telegram Integration

### TELEGRAM_BOT_TOKEN
- **Description:** Bot token from @BotFather for Telegram notifications
- **Default:** None
- **Example:** `TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
- **Required:** No (optional feature)
- **How to get:** 
  1. Message @BotFather on Telegram
  2. Create a new bot with `/newbot`
  3. Copy the token provided

### TELEGRAM_CHAT_ID
- **Description:** Chat ID where notifications will be sent
- **Default:** None
- **Example:** `TELEGRAM_CHAT_ID=123456789`
- **Required:** No (optional feature)
- **How to get:**
  1. Message your bot
  2. Visit `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
  3. Find your chat ID in the response

---

## PayWay Configuration

### PAYWAY_ENV
- **Description:** PayWay environment (sandbox or production)
- **Default:** `sandbox`
- **Options:** `sandbox`, `production`
- **Example:** `PAYWAY_ENV=sandbox`
- **Required:** Yes

### PAYWAY_TEST_MODE
- **Description:** Use mock QR codes instead of real PayWay API
- **Default:** `true`
- **Options:** `true`, `false`
- **Example:** `PAYWAY_TEST_MODE=true`
- **Required:** No
- **Note:** Set to `false` in production

### PAYWAY_MERCHANT_ID
- **Description:** Merchant ID from ABA Bank
- **Default:** None (sandbox ID provided)
- **Example:** `PAYWAY_MERCHANT_ID=ec474424`
- **Required:** Yes
- **Sandbox:** `ec474424`
- **Production:** Get from ABA Bank

### PAYWAY_API_KEY
- **Description:** API key from ABA Bank
- **Default:** None (sandbox key provided)
- **Example:** `PAYWAY_API_KEY=98e63c5d18f4c0515d02ee2cf7eed2a82d62a870`
- **Required:** Yes
- **Sandbox:** `98e63c5d18f4c0515d02ee2cf7eed2a82d62a870`
- **Production:** Get from ABA Bank

---

## JWT Configuration

### JWT_SECRET
- **Description:** Secret key for signing JWT tokens
- **Default:** None
- **Example:** `JWT_SECRET=your-super-secret-key-change-this-in-production`
- **Required:** Yes
- **Security:** 
  - Use a strong, random string (32+ characters)
  - Never commit to version control
  - Change in production
  - Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

---

## CORS Configuration

### ALLOWED_ORIGINS
- **Description:** Comma-separated list of allowed origins for CORS
- **Default:** `http://localhost:5173,http://localhost:3000`
- **Example:** `ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com`
- **Required:** Yes
- **Production:** Update with your production domain(s)

---

## Email Configuration

### EMAIL_HOST
- **Description:** SMTP server hostname
- **Default:** `smtp.gmail.com`
- **Example:** `EMAIL_HOST=smtp.gmail.com`
- **Required:** No (optional feature)
- **Common Hosts:**
  - Gmail: `smtp.gmail.com`
  - Outlook: `smtp-mail.outlook.com`
  - SendGrid: `smtp.sendgrid.net`

### EMAIL_PORT
- **Description:** SMTP server port
- **Default:** `587`
- **Example:** `EMAIL_PORT=587`
- **Required:** No
- **Common Ports:**
  - TLS: `587`
  - SSL: `465`
  - Unencrypted: `25` (not recommended)

### EMAIL_SECURE
- **Description:** Use SSL/TLS for email connection
- **Default:** `false`
- **Options:** `true`, `false`
- **Example:** `EMAIL_SECURE=false`
- **Required:** No
- **Note:** Use `false` for port 587 (STARTTLS), `true` for port 465 (SSL)

### EMAIL_USER
- **Description:** Email account username
- **Default:** None
- **Example:** `EMAIL_USER=your-email@gmail.com`
- **Required:** No
- **Gmail:** Use app-specific password, not your regular password
- **How to get Gmail app password:**
  1. Enable 2-factor authentication
  2. Go to Google Account > Security > App passwords
  3. Generate a new app password

### EMAIL_PASSWORD
- **Description:** Email account password or app-specific password
- **Default:** None
- **Example:** `EMAIL_PASSWORD=your-app-specific-password`
- **Required:** No
- **Security:** Never commit to version control

### EMAIL_FROM
- **Description:** "From" address for outgoing emails
- **Default:** `noreply@yourstore.com`
- **Example:** `EMAIL_FROM=noreply@alvis.com`
- **Required:** No

### ADMIN_EMAIL
- **Description:** Admin email for notifications
- **Default:** `admin@yourstore.com`
- **Example:** `ADMIN_EMAIL=admin@alvis.com`
- **Required:** No

---

## Example .env File

### Development
```env
# Server
PORT=4000

# Telegram (Optional)
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id

# PayWay (Sandbox)
PAYWAY_ENV=sandbox
PAYWAY_TEST_MODE=true
PAYWAY_MERCHANT_ID=ec474424
PAYWAY_API_KEY=98e63c5d18f4c0515d02ee2cf7eed2a82d62a870

# JWT
JWT_SECRET=development-secret-change-in-production

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Email (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@alvis.com
ADMIN_EMAIL=admin@alvis.com
```

### Production
```env
# Server
PORT=4000
NODE_ENV=production

# Telegram (Optional)
TELEGRAM_BOT_TOKEN=your-production-bot-token
TELEGRAM_CHAT_ID=your-production-chat-id

# PayWay (Production)
PAYWAY_ENV=production
PAYWAY_TEST_MODE=false
PAYWAY_MERCHANT_ID=your-production-merchant-id
PAYWAY_API_KEY=your-production-api-key

# JWT
JWT_SECRET=super-secure-random-string-32-chars-minimum

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=noreply@yourdomain.com
EMAIL_PASSWORD=your-production-app-password
EMAIL_FROM=noreply@yourdomain.com
ADMIN_EMAIL=admin@yourdomain.com
```

---

## Security Best Practices

### 1. Never Commit Secrets
- Add `.env` to `.gitignore`
- Use `.env.example` for documentation
- Never commit actual credentials

### 2. Use Strong Secrets
- Generate random JWT secrets (32+ characters)
- Use app-specific passwords for email
- Rotate secrets regularly

### 3. Environment-Specific Configuration
- Use different secrets for dev/staging/production
- Use sandbox credentials in development
- Use production credentials only in production

### 4. Access Control
- Limit who can access production `.env` files
- Use environment variable management tools (e.g., AWS Secrets Manager, HashiCorp Vault)
- Encrypt `.env` files at rest

### 5. Validation
- Validate all environment variables on startup
- Fail fast if required variables are missing
- Log configuration (without secrets) for debugging

---

## Troubleshooting

### Server won't start
- Check if all required variables are set
- Verify `.env` file is in the correct location (`server/.env`)
- Check for syntax errors in `.env` file

### PayWay not working
- Verify `PAYWAY_MERCHANT_ID` and `PAYWAY_API_KEY` are correct
- Check `PAYWAY_ENV` matches your credentials (sandbox/production)
- Set `PAYWAY_TEST_MODE=true` for development

### Email not sending
- Verify SMTP credentials are correct
- Check if 2-factor authentication is enabled (Gmail)
- Use app-specific password for Gmail
- Check firewall/network allows SMTP connections

### CORS errors
- Add your frontend URL to `ALLOWED_ORIGINS`
- Use comma-separated list for multiple origins
- Include protocol (http:// or https://)

---

## Environment Variable Checklist

### Before Development
- [ ] Copy `.env.example` to `.env`
- [ ] Set `JWT_SECRET` to a random string
- [ ] Configure PayWay sandbox credentials
- [ ] (Optional) Configure Telegram bot
- [ ] (Optional) Configure email SMTP

### Before Production
- [ ] Generate new `JWT_SECRET` (32+ characters)
- [ ] Get production PayWay credentials from ABA Bank
- [ ] Set `PAYWAY_TEST_MODE=false`
- [ ] Set `PAYWAY_ENV=production`
- [ ] Update `ALLOWED_ORIGINS` with production domain
- [ ] Configure production email credentials
- [ ] Set `NODE_ENV=production`
- [ ] Verify all secrets are secure and not committed

---

**Version:** 1.0.0  
**Last Updated:** March 23, 2026
