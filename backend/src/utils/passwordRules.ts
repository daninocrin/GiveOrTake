const MIN_LENGTH = 8
const MAX_LENGTH = 64

// every password has to pass all of these, the name is what the player reads
const RULES = [
  { name: `at least ${MIN_LENGTH} characters`, isOkay: (password: string) => password.length >= MIN_LENGTH },
  { name: `at most ${MAX_LENGTH} characters`, isOkay: (password: string) => password.length <= MAX_LENGTH },
  { name: 'a small letter', isOkay: (password: string) => /[a-z]/.test(password) },
  { name: 'a capital letter', isOkay: (password: string) => /[A-Z]/.test(password) },
  { name: 'a number', isOkay: (password: string) => /[0-9]/.test(password) },
  { name: 'a special symbol', isOkay: (password: string) => /[^A-Za-z0-9\s]/.test(password) },
]

/** Gives the rules a password breaks, an empty list means it's a good one. */
export const getBrokenRules = (password: string) => {
  return RULES.filter((rule) => !rule.isOkay(password)).map((rule) => rule.name)
}
