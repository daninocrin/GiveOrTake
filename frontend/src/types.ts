// how good a guess was, decided by the backend
export type Rating = 'perfect' | 'good' | 'okay' | 'poor'

// a question the player has guessed, shown on the result screen
export interface PlayedQuestion {
  id: number
  text: string
  guess: number
  answer: number
  difference: number
  unit: string
  rating: Rating
}

// a player who is logged in
export interface Player {
  id: number
  username: string
  streak: number // days in a row they finished
  isSaved?: boolean // true if logging in stopped the account from being deleted
}
