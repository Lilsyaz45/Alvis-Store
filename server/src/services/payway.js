import axios from 'axios'
import crypto from 'crypto'
import dotenv from 'dotenv'

dotenv.config()

const PAYWAY_MERCHANT_ID = process.env.PAYWAY_MERCHANT_ID
const PAYWAY_API_KEY = process.env.PAYWAY_API_KEY
const PAYWAY_ENV = process.env.PAYWAY_ENV || 'sandbox'
const PAYWAY_TEST_MODE = process.env.PAYWAY_TEST_MODE === 'true' // Enable mock QR for testing
const PAYWAY_API_URL = PAYWAY_ENV === 'production' 
  ? 'https://checkout.payway.com.kh/api/payment-gateway/v1/payments/generate-qr'
  : 'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/generate-qr'

export async function generateQR(orderData) {
  if (!PAYWAY_MERCHANT_ID || !PAYWAY_API_KEY) {
    throw new Error('PayWay not configured')
  }

  const reqTime = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, '').replace('T', '')
  const [firstName, ...lastNameArr] = (orderData.customerName || 'Customer').split(' ')
  const lastName = lastNameArr.join(' ') || ''
  
  const callbackUrl = Buffer.from(orderData.callbackUrl).toString('base64')
  
  const params = {
    req_time: reqTime,
    merchant_id: PAYWAY_MERCHANT_ID,
    tran_id: orderData.orderId,
    amount: orderData.amount.toFixed(2),
    first_name: firstName,
    last_name: lastName,
    email: orderData.customerEmail || '',
    phone: orderData.customerPhone || '',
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
  
  const response = await axios.post(PAYWAY_API_URL, params, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000
  })
  
  console.log('✅ PayWay QR generated successfully')
  
  return {
    qrImage: response.data.qrImage,
    qrString: response.data.qrString,
    tranId: orderData.orderId
  }
}

export async function generateQRWithErrorHandling(orderData) {
  // Test mode: return mock QR code for development
  if (PAYWAY_TEST_MODE) {
    console.log('🧪 TEST MODE: Returning mock QR code')
    return {
      qrImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      qrString: `MOCK_QR_${orderData.orderId}`,
      tranId: orderData.orderId
    }
  }

  try {
    return await generateQR(orderData)
  } catch (error) {
    console.error('❌ PayWay QR generation failed:')
    console.error('Status:', error.response?.status)
    console.error('Data:', error.response?.data)
    console.error('Order data:', {
      orderId: orderData.orderId,
      amount: orderData.amount,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone
    })
    throw error
  }
}
