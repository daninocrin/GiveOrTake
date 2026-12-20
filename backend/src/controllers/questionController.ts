import { Request, Response } from 'express'
import { getTodayQuestions, toPlayerQuestion } from '../services/questionPickerService.js'
import { checkGuess } from '../services/playerGuessService.js'
import { findPlayerId } from '../services/authService.js'
import { HttpError } from '../utils/httpError.js'
import { COOKIE_NAME } from './authController.js'

export const getDailyQuestions = async (req: Request, res: Response) => {
    const questions = await getTodayQuestions() // get today's questions
    const playerQuestion = questions.map(toPlayerQuestion) // hide answers for players
    res.json(playerQuestion) // send questions as JSON response
}

export const sendGuess = async (req: Request, res: Response) => {
    const { questionId, guess } = req.body // data player sends

    if (typeof guess !== 'number') {
        throw new HttpError(400, 'Invalid guess')
    }

    const result = await checkGuess(questionId, guess, await findPlayerId(req.cookies[COOKIE_NAME])) // check the guess
    res.json(result) // send result
}