# Email Service Setup Guide

The email service sends order confirmations and payment receipts to customers automatically.

## Features

✅ **Order Confirmation Email** - Sent when customer creates an order
✅ **Payment Confirmation Email** - Sent when payment is successfully processed
✅ **Admin Notifications** - Optional notifications to admin email

## Setup Instructions

### Option 1: Using Gmail (Recommended for Testing)

1. **Enable 2-Factor Authentication** on your Gmail account
   - Go to https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate App Password**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer" (or your device)
   - Google will generate a 16-character password

3. **Update .env file**
   ```
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
   EMAIL_FROM=noreply@yourstore.com
   ADMIN_EMAIL=admin@yourstore.com
   ```

4. **Restart the server**
   ```bash
   npm start
   ```

### Option 2: Using SendGrid (Recommended for Production)

1. **Create SendGrid Account**
   - Sign up at https://sendgrid.com
   - Verify your sender email

2. **Get API Key**
   - Go to Settings → API Keys
   - Create a new API key

3. **Update .env file**
   ```
   EMAIL_HOST=smtp.sendgrid.net
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=apikey
   EMAIL_PASSWORD=SG.your_api_key_here
   EMAIL_FROM=noreply@yourstore.com
   ADMIN_EMAIL=admin@yourstore.com
   ```

### Option 3: Using Other SMTP Providers

Configure the SMTP settings for your email provider:

**Mailgun:**
```
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_USER=postmaster@your-domain.mailgun.org
EMAIL_PASSWORD=your_mailgun_password
```

**AWS SES:**
```
EMAIL_HOST=email-smtp.region.amazonaws.com
EMAIL_PORT=587
EMAIL_USER=your_ses_username
EMAIL_PASSWORD=your_ses_password
```

## Testing Email Service

### Test Order Confirmation Email

1. Create an order through the website
2. Check the customer's email inbox
3. You should receive an order confirmation email

### Test Payment Confirmation Email

1. Complete the payment process
2. Check the customer's email inbox
3. You should receive a payment confirmation email

### Check Server Logs

The server will log email sending status:
```
✅ Email service ready
✅ Order confirmation sent to customer@example.com
✅ Payment confirmation sent to customer@example.com
```

If email is not configured:
```
⚠️ Email service not configured, skipping order confirmation
```

## Email Templates

### Order Confirmation Email
- Order ID
- Product details (name, color, size, quantity)
- Total amount
- Shipping address
- Next steps (payment instructions)

### Payment Confirmation Email
- Order ID
- Amount paid
- Payment status
- Order summary
- Shipping notification message

## Troubleshooting

### "Email service not configured"
- Make sure `EMAIL_USER` and `EMAIL_PASSWORD` are set in .env
- Restart the server after updating .env

### "Authentication failed"
- Verify your email credentials are correct
- For Gmail: Make sure you're using an App Password, not your regular password
- For SendGrid: Verify your API key is correct

### "Connection timeout"
- Check your firewall/network settings
- Verify the SMTP host and port are correct
- Try a different email provider

### Emails not arriving
- Check spam/junk folder
- Verify the recipient email address is correct
- Check server logs for error messages
- Verify your email provider allows sending

## Production Checklist

- [ ] Use a professional email service (SendGrid, Mailgun, AWS SES)
- [ ] Set up a branded sender email (noreply@yourdomain.com)
- [ ] Configure admin email for notifications
- [ ] Test email delivery before going live
- [ ] Monitor email delivery rates
- [ ] Set up email templates for branding
- [ ] Add unsubscribe links if needed
- [ ] Comply with email regulations (CAN-SPAM, GDPR)

## Disabling Email Service

If you want to disable email sending:
1. Remove or comment out `EMAIL_USER` in .env
2. The service will gracefully skip email sending
3. No errors will occur, just warnings in logs

## Support

For issues with specific email providers, refer to their documentation:
- Gmail: https://support.google.com/mail
- SendGrid: https://sendgrid.com/docs
- Mailgun: https://documentation.mailgun.com
- AWS SES: https://docs.aws.amazon.com/ses
