import { Question, sequelize } from '../models/index.js'
import type { Model } from 'sequelize'
import { getToday } from '../utils/dates.js'

// variables
const DAILY_ORDER = ['easy', 'medium', 'easy', 'medium', 'hard'] // the difficulty of question 1 to 5
export const QUESTIONS_PER_DAY = DAILY_ORDER.length
const POOL_SHARE = 1 / 3 // pick from the oldest third of the questions

/**
 * Picks random questions of one difficulty from the oldest third (unused ones first).
 *
 * @param difficulty - 'easy', 'medium' or 'hard'
 * @returns as many questions as a day needs of this difficulty
 */
const pickByDifficulty = async (difficulty: string) => {
    const amount = DAILY_ORDER.filter((item) => item === difficulty).length // how many we need
    const totalQuestions = await Question.count({ where: { difficulty } })
    const poolSize = Math.ceil(totalQuestions * POOL_SHARE) // how many is a third

    // get the oldest questions, unused ones first
    const oldestQuestions = await Question.findAll({
        where: { difficulty },
        order: [['lastUsed', 'ASC'], sequelize.random()],
        limit: poolSize
    })

    // shuffle and pick
    return oldestQuestions.sort(() => Math.random() - 0.5).slice(0, amount)
}

/**
 * Picks new questions for today and marks them with today's date.
 *
 * @param today - today's date as 'YYYY-MM-DD'
 * @returns the picked questions
 */
const pickNewQuestions = async (today: string) => {
    const pickedQuestions = [
        ...(await pickByDifficulty('easy')),
        ...(await pickByDifficulty('medium')),
        ...(await pickByDifficulty('hard'))
    ]

    // save today's date on pickedQuestions
    for (const question of pickedQuestions) {
        await question.update({ lastUsed: today })
    }

    return pickedQuestions
}

/**
 * Puts the questions in the order of DAILY_ORDER, the same for every player.
 *
 * @param questions - today's questions
 * @returns the same questions, in the right order
 */
const putInOrder = (questions: Model[]) => {
    const questionsLeft = [...questions].sort((a, b) => Number(a.get('id')) - Number(b.get('id')))
    const orderedQuestions: Model[] = []

    for (const difficulty of DAILY_ORDER) {
        const index = questionsLeft.findIndex((question) => question.get('difficulty') === difficulty)
        if (index !== -1) orderedQuestions.push(...questionsLeft.splice(index, 1)) // move it over
    }

    return [...orderedQuestions, ...questionsLeft] // older days can have a different mix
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
    return putInOrder(questionsToday)
  }

  return putInOrder(await pickNewQuestions(today))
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
 * @returns the question's id, difficulty, text and unit
 */
export const toPlayerQuestion = (question: Model) => {
    return {
        id: question.get('id'),
        difficulty: question.get('difficulty'),
        text: question.get('text'),
        unit: question.get('unit')
    }
}