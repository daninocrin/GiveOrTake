import { GuessStat, Question } from '../models/index.js'

/**
 * Adds one guess to the totals of a question.
 * If counting fails, the player can still play on.
 *
 * @param date - the day the question belongs to, as 'YYYY-MM-DD'
 */
export const countGuess = async (date: string, questionId: number, isGood: boolean) => {
  try {
    // make the row if this is the first guess of the day
    await GuessStat.bulkCreate([{ date, questionId }], { ignoreDuplicates: true })
    await GuessStat.increment({ guesses: 1, goodGuesses: isGood ? 1 : 0 }, { where: { date, questionId } })
  } catch (err) {
    console.error('Counting a guess failed', err)
  }
}

/** Gives the totals of every question on one day. */
export const getDayStats = async (date: string) => {
  const stats = await GuessStat.findAll({ where: { date }, order: [['guesses', 'DESC']] })
  const questions = await Question.findAll({ where: { id: stats.map((stat) => stat.get('questionId') as number) } })

  return stats.map((stat) => ({
    question: questions.find((question) => question.get('id') === stat.get('questionId'))?.get('text') as string,
    guesses: stat.get('guesses') as number,
    good: stat.get('goodGuesses') as number
  }))
}

/** Gives how many players started and finished, for every day. */
export const getAllStats = async (questionsPerDay: number) => {
  const stats = await GuessStat.findAll({ order: [['date', 'ASC']] })
  const guessesPerDay = new Map<string, number[]>()

  for (const stat of stats) {
    const date = stat.get('date') as string
    const guesses = guessesPerDay.get(date) ?? []
    guessesPerDay.set(date, [...guesses, stat.get('guesses') as number])
  }

  return [...guessesPerDay].map(([date, guesses]) => ({
    date,
    started: Math.max(...guesses), // everyone who plays answers the first question
    finished: guesses.length === questionsPerDay ? Math.min(...guesses) : 0 // the last question has the fewest guesses
  }))
}
