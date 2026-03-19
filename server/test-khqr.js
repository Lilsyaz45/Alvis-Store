import { BakongKHQR, MerchantInfo, khqrData } from 'bakong-khqr'

console.log('Testing KHQR generation...\n')

const optionalData = {
  currency: khqrData.currency.usd,
  amount: 19,
  billNumber: 'TEST-001',
  storeLabel: 'ALVIS Studio',
  terminalLabel: 'Test Customer',
}

console.log('Optional data:', optionalData)

try {
  const merchantInfo = new MerchantInfo(
    'noreaksatya@abaa',
    'ALVIS Studio',
    'Phnom Penh',
    optionalData
  )
  
  console.log('MerchantInfo created:', merchantInfo)
  
  const khqr = new BakongKHQR()
  const result = khqr.generateMerchant(merchantInfo)
  
  console.log('\n✅ Result:', result)
  console.log('QR String:', result?.data?.qr || 'NOT FOUND')
} catch (error) {
  console.error('❌ Error:', error.message)
  console.error('Stack:', error.stack)
}
