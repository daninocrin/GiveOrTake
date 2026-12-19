import { Question } from '../models/index.js'
import { getToday } from '../utils/getToday.js'
import { HttpError } from '../utils/httpError.js'

const GOOD_LIMIT = 0.2 // up to 20% off is good
const OKAY_LIMIT = 0.5 // up to 50% off is okay, more is poor

const getRating = (difference: number, answer: number) => {
  const percentageOff = difference / answer

  if (percentageOff <= GOOD_LIMIT) {
    return 'good'
  }

  if (percentageOff <= OKAY_LIMIT) {
    return 'okay'
  }

  return 'poor'
}

export const checkGuess = async (questionId: number, guess: number) => {
    const question = await Question.findByPk(questionId)

    // same error for both, so nobody can find out which questions exist
    if (!question || question.get('lastUsed') !== getToday()) {
        throw new HttpError(404, 'Question not found')
    }

    const answer = question.get('answer') as number // the correct answer
    const difference = Math.round(Math.abs(guess - answer) * 100) / 100 // how far off the guess was, rounded to 2 decimals

    return {
        answer: answer,
        difference: difference,
        unit: question.get('unit'),
        rating: getRating(difference, answer)
    }
}