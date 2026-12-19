import { Question } from '../models/index.js'
import { getToday, getYesterday } from '../utils/dates.js'
import { HttpError } from '../utils/httpError.js'
import { countGuess } from './statsService.js'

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

    // yesterday is allowed too, for players who are still playing after midnight
    const allowedDates = [getToday(), getYesterday()]

    // same error for both, so nobody can find out which questions exist
    if (!question || !allowedDates.includes(question.get('lastUsed') as string)) {
        throw new HttpError(404, 'Question not found')
    }

    const answer = question.get('answer') as number // the correct answer
    const difference = Math.round(Math.abs(guess - answer) * 100) / 100 // how far off the guess was, rounded to 2 decimals
    const rating = getRating(difference, answer)

    await countGuess(question.get('lastUsed') as string, questionId, rating === 'good')

    return {
        answer: answer,
        difference: difference,
        unit: question.get('unit'),
        rating: rating
    }
}