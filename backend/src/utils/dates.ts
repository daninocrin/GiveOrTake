/** Today's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getToday = () => {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }) // matches with db DATEONLY format
}

/** Yesterday's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getYesterday = () => {
  const date = new Date(getToday())
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}
