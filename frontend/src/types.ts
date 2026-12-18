// a question the player has guessed, shown on the result screen
export interface PlayedQuestion {
  text: string
  guess: number
  answer: number
  difference: number
  unit: string
}
