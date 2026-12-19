import type { PlayedQuestion } from './types'

const STORAGE_KEY = 'progress'

interface Progress {
  date: string
  playedQuestions: PlayedQuestion[]
}

/** Today's date in the Netherlands, as 'YYYY-MM-DD'. The same as in the backend. */
export const getToday = () => {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })
}

/** Saves the guesses in the player's browser. */
export const saveProgress = (date: string, playedQuestions: PlayedQuestion[]) => {
  const progress: Progress = { date, playedQuestions }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

/** Gives today's guesses, or an empty list if there are none. */
export const loadProgress = (): PlayedQuestion[] => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return []

  try {
    const progress: Progress = JSON.parse(saved)
    return progress.date === getToday() ? progress.playedQuestions : [] // an older day doesn't count
  } catch {
    return [] // the saved text is broken, so start fresh
  }
}
