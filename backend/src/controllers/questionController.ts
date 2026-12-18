import { Request, Response } from 'express'
import { getTodayQuestions } from '../services/questionPickerService.js'

export const getDailyQuestions = async (req: Request, res: Response) => {
    const questions = await getTodayQuestions() // get today's questions
    res.json(questions) // send questions as JSON response
}