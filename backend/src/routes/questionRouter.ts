import { Router } from 'express'
import { getDailyQuestions } from '../controllers/questionController.js'

const router = Router()

router.get('/today', getDailyQuestions)

export default router