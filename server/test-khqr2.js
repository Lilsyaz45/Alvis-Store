const { BakongKHQR, MerchantInfo, khqrData } = require('bakong-khqr')

console.log('Testing with require...\n')

const optionalData = {
  currency: khqrData.currency.usd,
  amount: 19,
  billNumber: 'TEST-001',
  storeLabel: 'ALVIS Studio',
}

console.log('Creating MerchantInfo...')

try {
  const merchantInfo = new MerchantInfo(
    'noreaksatya@abaa',
    'ALVIS Studio', 
    'Phnom Penh',
    optionalData
  )
  
  console.log('✅ MerchantInfo created')
  
  const khqr = new BakongKHQR()
  const result = khqr.generateMerchant(merchantInfo)
  
  console.log('✅ Result:', JSON.stringify(result, null, 2))
} catch (error) {
  console.error('❌ Error:', error)
}
