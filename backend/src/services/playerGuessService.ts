import { Question } from '../models/index.js'
import { getToday, getYesterday } from '../utils/dates.js'
import { HttpError } from '../utils/httpError.js'
import { countGuess } from './statsService.js'

const GOOD_LIMIT = 1.25 // up to 1.25 times too big or too small is good
const OKAY_LIMIT = 2 // up to 2 times too big or too small is okay, more is poor

/** Rates a guess by how many times it is too big or too small, so both count the same. */
const getRating = (guess: number, answer: number) => {
  if (guess <= 0) {
    return 'poor' // can't divide by 0, and no answer is 0 or less
  }

  const timesOff = Math.max(guess, answer) / Math.min(guess, answer) // 2 means double or half
  const roundedTimesOff = Math.round(timesOff * 1000) / 1000 // computers aren't exact with decimals

  if (roundedTimesOff <= GOOD_LIMIT) {
    return 'good'
  }

  if (roundedTimesOff <= OKAY_LIMIT) {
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
    const rating = getRating(guess, answer)

    await countGuess(question.get('lastUsed') as string, questionId, rating === 'good')

    return {
        answer: answer,
        difference: difference,
        unit: question.get('unit'),
        rating: rating
    }
}