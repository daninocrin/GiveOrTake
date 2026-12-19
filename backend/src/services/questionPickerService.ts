import { Question, sequelize } from '../models/index.js'
import type { Model } from 'sequelize'
import { getToday } from '../utils/dates.js'

// variables
const QUESTIONS_PER_DAY = 5 // questions per day limit
const POOL_PERCENTAGE = 0.2 // the oldest 20% of questions

/**
 * Picks random questions from the oldest 20% (unused ones first)
 * and marks them with today's date.
 *
 * @param today - today's date as 'YYYY-MM-DD'
 * @returns the picked questions
 */
const pickNewQuestions = async (today: string) => {
    const totalQuestions = await Question.count()
    const poolSize = Math.ceil(totalQuestions * POOL_PERCENTAGE) // how many is 20%

    // get the oldest questions, unused ones first
    const oldestQuestions = await Question.findAll({
        order: [['lastUsed', 'ASC'], sequelize.random()],
        limit: poolSize
    })

    // shuffle and pick 5 questions
    const pickedQuestions = oldestQuestions.sort(() => Math.random() - 0.5).slice(0, QUESTIONS_PER_DAY)

    // save today's date on pickedQuestions
    for (const question of pickedQuestions) {
        await question.update({ lastUsed: today })
    }

    return pickedQuestions
}

/**
 * Finds today's questions, or picks new ones if there are none yet.
 *
 * @returns today's questions, including their answers
 */
const findOrPickQuestions = async () => {
  const today = getToday()

  const questionsToday = await Question.findAll({ where: { lastUsed: today } })

  if (questionsToday.length > 0) {
    return questionsToday
  }

  return pickNewQuestions(today)
}

let currentSearch: ReturnType<typeof findOrPickQuestions> | null = null // the search that's running now

/**
 * Gets today's questions, the same ones for every player.
 * If a search is already running, everyone waits for that one,
 * so two players can never start two different picks.
 *
 * @returns today's questions, including their answers
 */
export const getTodayQuestions = () => {
  currentSearch ??= findOrPickQuestions().finally(() => {
    currentSearch = null // done, the next player starts a new search
  })

  return currentSearch
}

/**
 * Keeps only the fields a player should see, so the answer stays hidden.
 *
 * @param question - a question from the database
 * @returns the question's id, text and unit
 */
export const toPlayerQuestion = (question: Model) => {
    return {
        id: question.get('id'),
        text: question.get('text'),
        unit: question.get('unit')
    }
}