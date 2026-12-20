import { Op, type Model } from 'sequelize'
import { PlayedQuestion, Question, User } from '../models/index.js'
import { addDays, getDaysBetween, getToday, getYesterday } from '../utils/dates.js'
import { QUESTIONS_PER_DAY } from './questionPickerService.js'

const FIRST_DAY = '2026-12-19' // streaks didn't exist before this day

// a number of days in a row, and the last one of them as 'YYYY-MM-DD'
interface Streak {
  streak: number
  lastFinished: string
}

/** Gives a player's streak right now, it's 0 again after a missed day. */
export const getStreak = (user: Model) => {
  const lastFinished = user.get('lastFinished') as string | null

  // yesterday still counts, because the player has all of today to play
  const isAlive = lastFinished === getToday() || lastFinished === getYesterday()

  return isAlive ? (user.get('streak') as number) : 0
}

/** Puts two streaks together if there's no missed day between them, otherwise the newest one counts. */
const joinStreaks = (a: Streak, b: Streak): Streak => {
  const [older, newer] = a.lastFinished <= b.lastFinished ? [a, b] : [b, a]
  const firstDayOfOlder = addDays(older.lastFinished, 1 - older.streak)
  const firstDayOfNewer = addDays(newer.lastFinished, 1 - newer.streak)

  if (older.lastFinished < addDays(firstDayOfNewer, -1)) return newer // a missed day between them

  const firstDay = firstDayOfOlder < firstDayOfNewer ? firstDayOfOlder : firstDayOfNewer
  return { streak: getDaysBetween(firstDay, newer.lastFinished) + 1, lastFinished: newer.lastFinished }
}

/** Adds days to a player's streak. Adding the same days twice changes nothing. */
const addStreak = async (userId: number, newStreak: Streak) => {
  const user = await User.findByPk(userId)
  if (!user) return

  const lastFinished = user.get('lastFinished') as string | null
  const streak = user.get('streak') as number

  await user.update(lastFinished ? joinStreaks({ streak, lastFinished }, newStreak) : newStreak)
}

/**
 * Remembers that a player did a question, and counts the day if it was the last one.
 *
 * @param userId - the player
 * @param date - the day of the question, as 'YYYY-MM-DD' (yesterday if they play after midnight)
 * @param questionId - the question
 * @returns the player's streak
 */
export const addPlayedQuestion = async (userId: number, date: string, questionId: number) => {
  const played = { userId, date, questionId }
  await PlayedQuestion.bulkCreate([played], { ignoreDuplicates: true })

  const total = await PlayedQuestion.count({ where: { userId, date } })
  if (total >= QUESTIONS_PER_DAY) await addStreak(userId, { streak: 1, lastFinished: date })

  const user = await User.findByPk(userId)
  return user ? getStreak(user) : 0
}

/**
 * Moves what a player did without being logged in to their account.
 *
 * @param userId - the player
 * @param browserStreak - the streak in their browser, or null
 * @param questionIds - the questions they did today
 * @returns the player's streak
 */
export const moveToAccount = async (userId: number, browserStreak: Streak | null, questionIds: number[]) => {
  if (browserStreak && [getToday(), getYesterday()].includes(browserStreak.lastFinished)) {
    // players can change their browser, so never more days than streaks exist
    const mostDays = getDaysBetween(FIRST_DAY, browserStreak.lastFinished) + 1
    await addStreak(userId, { ...browserStreak, streak: Math.min(browserStreak.streak, mostDays) })
  }

  const questions = await Question.findAll({ where: { id: questionIds, lastUsed: getToday() } })
  for (const question of questions) {
    await addPlayedQuestion(userId, getToday(), question.get('id') as number)
  }

  const user = await User.findByPk(userId)
  return user ? getStreak(user) : 0
}

/** Forgets which questions were played on older days, only the streak stays. */
export const deleteOldPlayedQuestions = async () => {
  await PlayedQuestion.destroy({ where: { date: { [Op.lt]: getYesterday() } } })
}
