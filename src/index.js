import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import chatbotRouter from './routes/chatbot.js'
import recommendRouter from './routes/recommend.js'
import stockRouter from './routes/stock.js'

const app = express()
app.use(express.json({ limit: '2mb' }))
app.use(morgan('dev'))

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'pharma-ai-service', uptime: process.uptime() })
})

app.use('/api/chatbot', chatbotRouter)
app.use('/api/recommend', recommendRouter)
app.use('/api/stock', stockRouter)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`✅ Pharma AI Service listening on http://localhost:${PORT}`)
})