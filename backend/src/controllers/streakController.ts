import { Request, Response } from 'express'
import { getPlayer, verifyToken } from '../services/authService.js'
import { moveToAccount } from '../services/streakService.js'
import { HttpError } from '../utils/httpError.js'
import { COOKIE_NAME } from './authController.js'

// moves the streak and today's questions from the browser to the account
export const moveStreak = async (req: Request, res: Response) => {
    const { id } = await getPlayer(verifyToken(req.cookies[COOKIE_NAME]))
    const { browserStreak, questionIds } = req.body ?? {} // data player sends

    const isGoodStreak =
        browserStreak === null ||
        (Number.isInteger(browserStreak?.streak) &&
            browserStreak.streak > 0 &&
            typeof browserStreak.lastFinished === 'string')
    const areGoodIds = Array.isArray(questionIds) && questionIds.length <= 20 && questionIds.every(Number.isInteger)

    if (!isGoodStreak || !areGoodIds) {
        throw new HttpError(400, 'Invalid streak')
    }

    const streak = browserStreak && { streak: browserStreak.streak, lastFinished: browserStreak.lastFinished }
    res.json({ streak: await moveToAccount(id, streak, questionIds) })
}
