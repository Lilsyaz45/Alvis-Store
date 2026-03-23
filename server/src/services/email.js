import nodemailer from 'nodemailer'

// Lazy transporter: created on first use so env vars are guaranteed to be loaded
let _transporter = null

function getTransporter() {
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    })
  }
  return _transporter
}

export async function sendOrderConfirmation(order, product) {
  if (!process.env.EMAIL_USER) {
    console.warn('⚠️ Email service not configured, skipping order confirmation')
    return
  }

  const orderDate = new Date(order.created_at).toLocaleDateString()
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: #fff; padding: 20px; text-align: center; }
          .content { padding: 20px; border: 1px solid #ddd; }
          .order-details { background: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
          .button { background: #000; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Confirmation</h1>
          </div>
          
          <div class="content">
            <p>Hi ${order.customer_name},</p>
            
            <p>Thank you for your order! We've received your ${order.type} and are processing it.</p>
            
            <div class="order-details">
              <h3>Order Details</h3>
              <div class="detail-row">
                <span>Order ID:</span>
                <strong>${order.order_id}</strong>
              </div>
              <div class="detail-row">
                <span>Date:</span>
                <strong>${orderDate}</strong>
              </div>
              <div class="detail-row">
                <span>Product:</span>
                <strong>${product.name} (${product.color})</strong>
              </div>
              <div class="detail-row">
                <span>Size:</span>
                <strong>${order.size}</strong>
              </div>
              <div class="detail-row">
                <span>Quantity:</span>
                <strong>${order.quantity}</strong>
              </div>
              <div class="detail-row">
                <span>Total Amount:</span>
                <strong>$${order.total_amount.toFixed(2)}</strong>
              </div>
            </div>

            <div class="order-details">
              <h3>Shipping Address</h3>
              <p>${order.customer_name}<br/>
              ${order.customer_address || 'Address not provided'}<br/>
              ${order.customer_phone}</p>
            </div>

            <p>Next step: Complete your payment using the QR code sent to you. Once payment is confirmed, you'll receive a shipping notification.</p>

            <p>If you have any questions, please reply to this email or contact us.</p>

            <p>Thank you for your purchase!</p>
          </div>

          <div class="footer">
            <p>This is an automated email. Please do not reply directly.</p>
          </div>
        </div>
      </body>
    </html>
  `

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: order.customer_email,
      subject: `Order Confirmation - ${order.order_id}`,
      html,
    })
    console.log(`✅ Order confirmation sent to ${order.customer_email}`)
  } catch (error) {
    console.error('❌ Failed to send order confirmation:', error.message)
  }
}

export async function sendPaymentConfirmation(order, product) {
  if (!process.env.EMAIL_USER) {
    console.warn('⚠️ Email service not configured, skipping payment confirmation')
    return
  }

  const orderDate = new Date(order.created_at).toLocaleDateString()
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: #fff; padding: 20px; text-align: center; }
          .content { padding: 20px; border: 1px solid #ddd; }
          .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .order-details { background: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Confirmed</h1>
          </div>
          
          <div class="content">
            <p>Hi ${order.customer_name},</p>
            
            <div class="success">
              <strong>✓ Payment Received</strong><br/>
              Your payment has been successfully processed. Thank you!
            </div>

            <div class="order-details">
              <h3>Payment Details</h3>
              <div class="detail-row">
                <span>Order ID:</span>
                <strong>${order.order_id}</strong>
              </div>
              <div class="detail-row">
                <span>Amount Paid:</span>
                <strong>$${order.total_amount.toFixed(2)}</strong>
              </div>
              <div class="detail-row">
                <span>Payment Status:</span>
                <strong>Completed</strong>
              </div>
              <div class="detail-row">
                <span>Date:</span>
                <strong>${orderDate}</strong>
              </div>
            </div>

            <div class="order-details">
              <h3>Order Summary</h3>
              <div class="detail-row">
                <span>Product:</span>
                <strong>${product.name} (${product.color})</strong>
              </div>
              <div class="detail-row">
                <span>Size:</span>
                <strong>${order.size}</strong>
              </div>
              <div class="detail-row">
                <span>Quantity:</span>
                <strong>${order.quantity}</strong>
              </div>
            </div>

            <p>Your order is now confirmed and will be prepared for shipment. You'll receive a shipping notification with tracking information soon.</p>

            <p>Thank you for your purchase!</p>
          </div>

          <div class="footer">
            <p>This is an automated email. Please do not reply directly.</p>
          </div>
        </div>
      </body>
    </html>
  `

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: order.customer_email,
      subject: `Payment Confirmed - ${order.order_id}`,
      html,
    })
    console.log(`✅ Payment confirmation sent to ${order.customer_email}`)
  } catch (error) {
    console.error('❌ Failed to send payment confirmation:', error.message)
  }
}

export async function sendAdminNotification(subject, message) {
  if (!process.env.EMAIL_USER || !process.env.ADMIN_EMAIL) {
    return
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: #fff; padding: 20px; text-align: center; }
          .content { padding: 20px; border: 1px solid #ddd; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${subject}</h1>
          </div>
          
          <div class="content">
            ${message}
          </div>

          <div class="footer">
            <p>This is an automated notification from your store admin system.</p>
          </div>
        </div>
      </body>
    </html>
  `

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject,
      html,
    })
  } catch (error) {
    console.error('❌ Failed to send admin notification:', error.message)
  }
}

export async function sendPasswordResetEmail(email, name, resetLink) {
  if (!process.env.EMAIL_USER) {
    console.warn('⚠️ Email service not configured, skipping password reset email')
    console.log(`Password reset link for ${email}: ${resetLink}`)
    return
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #000; color: #fff; padding: 20px; text-align: center; }
          .content { padding: 20px; border: 1px solid #ddd; border-top: none; }
          .button { 
            background: #000; 
            color: #fff !important; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 5px; 
            display: inline-block; 
            margin: 20px 0;
            font-weight: bold;
          }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
          .warning { font-size: 12px; color: #666; font-style: italic; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Password Reset Request</h2>
          </div>
          
          <div class="content">
            <p>Hi ${name},</p>
            
            <p>We received a request to reset your password. Click the button below to choose a new password:</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Reset Password</a>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; font-size: 14px; color: #0066cc;">${resetLink}</p>
            
            <p class="warning">This link will expire in 24 hours. If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
          </div>

          <div class="footer">
            <p>This is an automated email from ${process.env.APP_NAME || 'Our Store'}. Please do not reply directly.</p>
          </div>
        </div>
      </body>
    </html>
  `

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: 'Reset Your Password',
      html,
    })
    console.log(`✅ Password reset email sent to ${email}`)
  } catch (error) {
    console.error('❌ Failed to send password reset email:', error.message)
    throw error
  }
}
