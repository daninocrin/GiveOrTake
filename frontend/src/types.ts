// how good a guess was, decided by the backend
export type Rating = 'good' | 'okay' | 'poor'

// a question the player has guessed, shown on the result screen
export interface PlayedQuestion {
  text: string
  guess: number
  answer: number
  difference: number
  unit: string
}
