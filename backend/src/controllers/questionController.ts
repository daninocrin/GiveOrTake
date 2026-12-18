import { Request, Response } from 'express'
import { getTodayQuestions, toPlayerQuestion } from '../services/questionPickerService.js'

export const getDailyQuestions = async (req: Request, res: Response) => {
    const questions = await getTodayQuestions() // get today's questions
    const playerQuestion = questions.map(toPlayerQuestion) // hide answers for players
    res.json(playerQuestion) // send questions as JSON response
}