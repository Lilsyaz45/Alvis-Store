import { BakongKHQR } from 'bakong-khqr'
import readline from 'readline'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

console.log('📱 KHQR Decoder')
console.log('Paste your QR code string and press Enter:\n')

rl.on('line', (qrString) => {
  try {
    const decoded = BakongKHQR.decode(qrString)
    console.log('\n✅ Decoded successfully!')
    console.log('Bakong ID:', decoded.merchantId || decoded.accountId || 'Not found')
    console.log('Merchant Name:', decoded.merchantName || 'Not found')
    console.log('City:', decoded.merchantCity || 'Not found')
    console.log('\nFull data:', JSON.stringify(decoded, null, 2))
  } catch (error) {
    console.error('❌ Failed to decode:', error.message)
  }
  rl.close()
})
