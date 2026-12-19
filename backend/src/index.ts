import { existsSync } from 'node:fs'
import cookieParser from 'cookie-parser'
import express from 'express'
import { initDatabase } from './models/index.js'
import authRouter from './routes/authRouter.js'
import questionRouter from './routes/questionRouter.js'
import { errorHandler } from './middleware/errorHandler.js'

if (existsSync('.env')) process.loadEnvFile() // reads the secrets from .env

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(express.json())
app.use(cookieParser()) // reads the cookies into req.cookies

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/questions', questionRouter) // /api/questions/ routes
app.use('/api/auth', authRouter) // /api/auth/ routes
app.use(errorHandler) // handles all errors, must be last
await initDatabase(); // Connects to the database and initializes models

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`)
})