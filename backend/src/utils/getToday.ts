/** Today's date in the Netherlands, as 'YYYY-MM-DD'. */
export const getToday = () => {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }) // matches with db DATEONLY format
}
