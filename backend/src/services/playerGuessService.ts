import { Question } from '../models/index.js'
import { HttpError } from '../utils/httpError.js'

export const checkGuess = async (questionId: number, guess: number) => {
    const question = await Question.findByPk(questionId)

    if (!question) {
        throw new HttpError(404, 'Question not found')
    }

    const answer = question.get('answer') as number // the correct answer
    const difference = Math.round(Math.abs(guess - answer) * 100) / 100 // how far off the guess was, rounded to 2 decimals

    return {
        answer: answer,
        difference: difference,
        unit: question.get('unit')
    }
}