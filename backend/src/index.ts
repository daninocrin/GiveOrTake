import express from 'express'
import { initDatabase } from './models/index.js'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

await initDatabase(); // Connects to the database and initializes models

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`)
})