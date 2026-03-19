import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import axios from 'axios'
import crypto from 'crypto'

dotenv.config()

const app = express()
const port = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID
const PAYWAY_MERCHANT_ID = process.env.PAYWAY_MERCHANT_ID
const PAYWAY_API_KEY = process.env.PAYWAY_API_KEY
const PAYWAY_ENV = process.env.PAYWAY_ENV || 'sandbox'
const PAYWAY_API_URL = PAYWAY_ENV === 'production' 
  ? 'https://checkout.payway.com.kh/api/payment-gateway/v1/payments/generate-qr'
  : 'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/generate-qr'

// Store pending invoices in memory
const pendingInvoices = new Map()
const paymentStatuses = new Map()

console.log('🚀 Server starting...')
console.log('📱 Telegram configured:', !!(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID))
console.log('💳 PayWay configured:', !!(PAYWAY_MERCHANT_ID && PAYWAY_API_KEY))
console.log('🌍 PayWay environment:', PAYWAY_ENV)

async function sendToTelegram(message) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    throw new Error('Telegram credentials missing')
  }

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`
  
  const response = await axios.post(url, {
    chat_id: TELEGRAM_CHAT_ID,
    text: message,
    parse_mode: 'Markdown',
  }, {
    timeout: 10000
  })
  
  console.log('✅ Telegram message sent')
  return response.data
}



app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/payment/generate-qr', async (req, res) => {
  console.log('\n💳 Generating PayWay QR')
  
  const { amount, orderId, customerName, customerPhone, customerEmail } = req.body
  
  if (!PAYWAY_MERCHANT_ID || !PAYWAY_API_KEY) {
    return res.status(500).json({ ok: false, error: 'payway_not_configured' })
  }

  try {
    const reqTime = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, '').replace('T', '')
    const [firstName, ...lastNameArr] = (customerName || 'Customer').split(' ')
    const lastName = lastNameArr.join(' ') || ''
    
    const callbackUrl = Buffer.from(`http://localhost:${port}/api/payment/callback`).toString('base64')
    
    const params = {
      req_time: reqTime,
      merchant_id: PAYWAY_MERCHANT_ID,
      tran_id: orderId,
      amount: amount.toFixed(2),
      first_name: firstName,
      last_name: lastName,
      email: customerEmail || '',
      phone: customerPhone || '',
      payment_option: 'abapay_khqr',
      currency: 'USD',
      lifetime: 30,
      callback_url: callbackUrl,
      purchase_type: 'purchase',
    }
    
    const hashString = params.req_time + params.merchant_id + params.tran_id + params.amount + 
      '' + params.first_name + params.last_name + params.email + params.phone + params.purchase_type + 
      params.payment_option + params.callback_url + '' + params.currency + '' + '' + '' + 
      params.lifetime
    
    params.hash = crypto.createHmac('sha512', PAYWAY_API_KEY).update(hashString).digest('base64')
    
    console.log('Calling PayWay API...')
    
    const response = await axios.post(
      PAYWAY_API_URL,
      params,
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      }
    )
    
    console.log('✅ QR generated:', response.data.qrString?.substring(0, 50) + '...')
    
    // Store invoice for callback
    pendingInvoices.set(orderId, req.body.invoiceText || '')
    
    res.json({ 
      ok: true, 
      qrImage: response.data.qrImage,
      qrString: response.data.qrString,
      tranId: orderId
    })
  } catch (error) {
    console.error('❌ PayWay error:', error.response?.data || error.message)
    res.status(500).json({ ok: false, error: error.response?.data || error.message })
  }
})

app.post('/api/payment/callback', async (req, res) => {
  console.log('\n🔔 Payment callback received')
  console.log('Data:', req.body)
  
  const { tran_id, status } = req.body
  
  if (status === '0') {
    const invoiceText = pendingInvoices.get(tran_id) || 'Payment received'
    
    try {
      await sendToTelegram(invoiceText)
      console.log('✅ Invoice sent to Telegram')
      pendingInvoices.delete(tran_id)
      paymentStatuses.set(tran_id, true)
    } catch (error) {
      console.error('❌ Failed to send invoice:', error.message)
    }
  }
  
  res.json({ ok: true })
})

app.get('/api/payment/status/:orderId', (req, res) => {
  const { orderId } = req.params
  const paid = paymentStatuses.get(orderId) || false
  res.json({ paid })
})

app.post('/api/payment/confirm', async (req, res) => {
  console.log('\n✅ Manual payment confirmation')
  
  const { orderId, invoiceText } = req.body
  
  if (!orderId || !invoiceText) {
    return res.status(400).json({ ok: false, error: 'missing_data' })
  }

  try {
    await sendToTelegram(invoiceText)
    console.log('✅ Invoice sent to Telegram\n')
    pendingInvoices.delete(orderId)
    res.json({ ok: true })
  } catch (error) {
    console.error('❌ Failed to send invoice\n')
    res.status(500).json({ ok: false, error: 'telegram_failed' })
  }
})

app.listen(port, () => {
  console.log(`✨ Server running on http://localhost:${port}\n`)
})
