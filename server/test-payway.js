import dotenv from 'dotenv'
import axios from 'axios'
import crypto from 'crypto'

dotenv.config()

const PAYWAY_MERCHANT_ID = process.env.PAYWAY_MERCHANT_ID
const PAYWAY_API_KEY = process.env.PAYWAY_API_KEY

console.log('Testing PayWay QR generation...\n')
console.log('Merchant ID:', PAYWAY_MERCHANT_ID)
console.log('API Key:', PAYWAY_API_KEY?.substring(0, 10) + '...\n')

const reqTime = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, '').replace('T', '')
const tranId = 'TEST-' + Date.now()
const amount = '19.99'

const params = {
  req_time: reqTime,
  merchant_id: PAYWAY_MERCHANT_ID,
  tran_id: tranId,
  amount: amount,
  first_name: 'Test',
  last_name: 'Customer',
  email: 'test@test.com',
  phone: '012345678',
  payment_option: 'abapay_khqr',
  currency: 'USD',
  lifetime: 30,
  callback_url: '',
  purchase_type: 'purchase',
}

const hashString = params.req_time + params.merchant_id + params.tran_id + params.amount + 
  '' + params.first_name + params.last_name + params.email + params.phone + params.purchase_type + 
  params.payment_option + params.callback_url + '' + params.currency + '' + '' + '' + 
  params.lifetime

console.log('Hash string:', hashString)

const hash = crypto.createHmac('sha512', PAYWAY_API_KEY).update(hashString).digest('base64')
params.hash = hash

console.log('Hash:', hash.substring(0, 30) + '...\n')
console.log('Calling PayWay API...\n')

axios.post(
  'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/generate-qr',
  params,
  {
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000
  }
)
.then(response => {
  console.log('✅ SUCCESS!')
  console.log('Response:', JSON.stringify(response.data, null, 2))
})
.catch(error => {
  console.error('❌ FAILED!')
  console.error('Error:', error.response?.data || error.message)
})
