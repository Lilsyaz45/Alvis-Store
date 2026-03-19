import { BakongKHQR } from 'bakong-khqr'

const qrString = '00020101021129450016abaakbppxxx@abaa01096000162930208ABA Bank40600006abaP2P0112A3B08DB9709F020960001629303090032314300404Dual5204000053031165802KH5917NOREAK SATYA SOTH6010Phnom Penh63040535'

console.log('Decoding your QR code...\n')

try {
  const decoded = BakongKHQR.decode(qrString)
  console.log('✅ Decoded successfully!\n')
  console.log('Full data:', JSON.stringify(decoded, null, 2))
} catch (error) {
  console.error('❌ Failed:', error.message)
}
