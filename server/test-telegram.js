import dotenv from 'dotenv'
import axios from 'axios'

dotenv.config()

const token = process.env.TELEGRAM_BOT_TOKEN
const chatId = process.env.TELEGRAM_CHAT_ID

console.log('Testing Telegram...')
console.log('Token:', token ? `${token.substring(0, 10)}...` : 'MISSING')
console.log('Chat ID:', chatId || 'MISSING')

if (!token || !chatId) {
  console.error('❌ Missing credentials in .env')
  process.exit(1)
}

const url = `https://api.telegram.org/bot${token}/sendMessage`

axios.post(url, {
  chat_id: chatId,
  text: '🧪 Test message from ALVIS Studio order system',
  parse_mode: 'Markdown',
})
.then(response => {
  console.log('✅ SUCCESS! Message sent to Telegram')
  console.log('Response:', response.data)
})
.catch(error => {
  console.error('❌ FAILED:', error.response?.data || error.message)
  process.exit(1)
})
