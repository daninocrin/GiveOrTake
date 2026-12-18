import { Router } from 'express'
import { getDailyQuestions, sendGuess } from '../controllers/questionController.js'

const router = Router()

router.get('/today', getDailyQuestions)
router.post('/guess', sendGuess)

export default router