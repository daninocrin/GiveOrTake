import { getToday } from './progress'

const STORAGE_KEY = 'streak'

interface SavedStreak {
  streak: number
  lastFinished: string // the last day the player finished, as 'YYYY-MM-DD'
}

/** The day before a date, both as 'YYYY-MM-DD'. The same as in the backend. */
const getDayBefore = (day: string) => {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

/** Reads the streak from the player's browser, or null if there is none. */
const loadStreak = (): SavedStreak | null => {
  try {
    const saved: SavedStreak | null = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    const isGood = typeof saved?.streak === 'number' && typeof saved.lastFinished === 'string'
    return isGood ? saved : null
  } catch {
    return null // the saved text is broken, so start fresh
  }
}

/** Gives the streak right now, it's 0 again after a missed day. */
export const getStreak = () => {
  const saved = loadStreak()
  if (!saved) return 0

  // yesterday still counts, because the player has all of today to play
  const today = getToday()
  const isAlive = saved.lastFinished === today || saved.lastFinished === getDayBefore(today)

  return isAlive ? saved.streak : 0
}

/** Counts a day in which the player finished all the questions, and gives the new streak. */
export const finishDay = (date: string) => {
  const saved = loadStreak()
  if (saved && saved.lastFinished >= date) return getStreak() // a day only counts once

  const playedDayBefore = saved?.lastFinished === getDayBefore(date)
  const newStreak: SavedStreak = { streak: playedDayBefore ? saved.streak + 1 : 1, lastFinished: date }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newStreak))

  return getStreak()
}
