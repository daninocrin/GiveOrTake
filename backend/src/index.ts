import express from 'express'
import { initDatabase } from './models/index.js'
import questionRouter from './routes/questionRouter.js'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/questions', questionRouter) // /api/questions/ routes
await initDatabase(); // Connects to the database and initializes models

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`)
})