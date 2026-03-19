import { BakongKHQR, MerchantInfo, khqrData } from 'bakong-khqr'

console.log('Testing with your Bakong ID: sot_noreaksattya@bkrt\n')

try {
  const khqr = new BakongKHQR()
  
  const merchantInfo = new MerchantInfo(
    'sot_noreaksattya@bkrt',
    'ALVIS Studio',
    'Phnom Penh',
    {
      currency: khqrData.currency.usd,
      amount: 19,
      billNumber: 'TEST-001',
      storeLabel: 'ALVIS Studio',
    }
  )
  
  console.log('Generating KHQR...')
  const result = khqr.generateMerchant(merchantInfo)
  
  console.log('✅ Success!')
  console.log('QR String:', result.data.qr.substring(0, 50) + '...')
  console.log('MD5:', result.data.md5)
} catch (error) {
  console.error('❌ Failed:', error.message || error)
  console.error('Stack:', error.stack)
}
