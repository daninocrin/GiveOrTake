import { Router } from 'express'
import {
    changeForgottenPassword,
    deleteMe,
    forgotPassword,
    getMe,
    login,
    logout,
    register
} from '../controllers/authController.js'
import { loginLimiter, mailLimiter, registerLimiter } from '../middleware/authLimiters.js'

const router = Router()

router.post('/register', registerLimiter, register)
router.post('/login', loginLimiter, login)
router.post('/logout', logout)
router.post('/forgot-password', mailLimiter, forgotPassword)
router.post('/reset-password', loginLimiter, changeForgottenPassword)
router.get('/me', getMe)
router.delete('/me', loginLimiter, deleteMe) // asks for the password, so it has the same limit

export default router
