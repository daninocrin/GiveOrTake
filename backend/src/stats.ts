import { initDatabase, sequelize } from './models/index.js'
import { getAllStats, getDayStats } from './services/statsService.js'

// Shows how many people played.
// npm run stats               -> every day
// npm run stats 2026-12-19    -> the questions of one day
const QUESTIONS_PER_DAY = 5 // the same as in questionPickerService.ts

await initDatabase()

const date = process.argv[2]
const rows = date ? await getDayStats(date) : await getAllStats(QUESTIONS_PER_DAY)

if (rows.length > 0) {
  console.table(rows)
} else {
  console.log('No guesses yet.')
}

await sequelize.close()
