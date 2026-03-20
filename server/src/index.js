import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import './config/database.js'
import productsRouter from './routes/products.js'
import ordersRouter from './routes/orders.js'
import paymentRouter from './routes/payment.js'
import authRouter from './routes/auth.js'
import adminRouter from './routes/admin.js'
import customerAuthRouter from './routes/customer-auth.js'
import customerRouter from './routes/customer.js'
import cartRouter from './routes/cart.js'
import { errorHandler } from './middleware/errorHandler.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 4000

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',').map(o => o.trim()) || ['http://localhost:5173', 'http://localhost:3000']
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(null, true) // Allow for now, can be strict later
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())

console.log('🚀 Server starting...')
console.log('📱 Telegram configured:', !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID))
console.log('💳 PayWay configured:', !!(process.env.PAYWAY_MERCHANT_ID && process.env.PAYWAY_API_KEY))
console.log('🌍 PayWay environment:', process.env.PAYWAY_ENV || 'sandbox')
console.log('🔒 CORS allowed origins:', allowedOrigins.join(', '))

app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/products', productsRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/payment', paymentRouter)
app.use('/api/auth', authRouter)
app.use('/api/admin', adminRouter)
app.use('/api/customer/auth', customerAuthRouter)
app.use('/api/customers', customerRouter)
app.use('/api/cart', cartRouter)

app.use(errorHandler)

app.listen(port, () => {
  console.log(`✨ Server running on http://localhost:${port}\n`)
})
