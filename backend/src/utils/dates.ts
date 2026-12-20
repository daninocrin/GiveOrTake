/** Today's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getToday = () => {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }) // matches with db DATEONLY format
}

/** The date a number of days later, or earlier with a minus. Both as 'YYYY-MM-DD'. */
export const addDays = (day: string, days: number) => {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** How many days there are from one date to another, both as 'YYYY-MM-DD'. */
export const getDaysBetween = (from: string, to: string) => {
  return (Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000)
}

/** Yesterday's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getYesterday = () => addDays(getToday(), -1)
