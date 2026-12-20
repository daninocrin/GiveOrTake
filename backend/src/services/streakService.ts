import type { Model } from 'sequelize'
import { User } from '../models/index.js'
import { getDayBefore, getToday, getYesterday } from '../utils/dates.js'

/** Gives a player's streak right now, it's 0 again after a missed day. */
export const getStreak = (user: Model) => {
  const lastFinished = user.get('lastFinished') as string | null

  // yesterday still counts, because the player has all of today to play
  const isAlive = lastFinished === getToday() || lastFinished === getYesterday()

  return isAlive ? (user.get('streak') as number) : 0
}

/**
 * Counts a day in which the player finished all the questions.
 *
 * @param userId - the player
 * @param date - the day of the questions, as 'YYYY-MM-DD' (yesterday if they finished after midnight)
 * @returns the player's streak
 */
export const finishDay = async (userId: number, date: string) => {
  const user = await User.findByPk(userId)
  if (!user) return 0

  const lastFinished = user.get('lastFinished') as string | null

  // a day only counts once
  if (lastFinished && lastFinished >= date) return getStreak(user)

  const playedDayBefore = lastFinished === getDayBefore(date)
  const streak = playedDayBefore ? (user.get('streak') as number) + 1 : 1

  // only if nothing changed in the meantime, so two requests at once can't count twice
  await User.update({ streak, lastFinished: date }, { where: { id: userId, lastFinished } })
  await user.reload()

  return getStreak(user)
}
