import { Router } from 'express'
import { moveStreak } from '../controllers/streakController.js'

const router = Router()

router.post('/', moveStreak)

export default router
