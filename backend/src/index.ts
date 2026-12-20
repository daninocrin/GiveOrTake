import { existsSync } from 'node:fs'
import cookieParser from 'cookie-parser'
import express from 'express'
import { initDatabase } from './models/index.js'
import authRouter from './routes/authRouter.js'
import questionRouter from './routes/questionRouter.js'
import streakRouter from './routes/streakRouter.js'
import { deleteOldAccounts } from './services/authService.js'
import { deleteOldPlayedQuestions } from './services/streakService.js'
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
app.use('/api/streak', streakRouter) // /api/streak/ routes
app.use(errorHandler) // handles all errors, must be last
await initDatabase(); // Connects to the database and initializes models

// deletes accounts whose 30 days are over and old played questions, now and every hour
const cleanUp = () => Promise.all([deleteOldAccounts(), deleteOldPlayedQuestions()]).catch(console.error)
cleanUp()
setInterval(cleanUp, 60 * 60 * 1000)

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`)
})