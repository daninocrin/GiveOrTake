/** Today's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getToday = () => {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }) // matches with db DATEONLY format
}

/** The day before a date, both as 'YYYY-MM-DD'. */
export const getDayBefore = (day: string) => {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

/** Yesterday's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getYesterday = () => getDayBefore(getToday())
