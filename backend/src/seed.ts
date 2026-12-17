import { sequelize, initDatabase, Question } from './models/index.js'

// Adds the questions to the database. Can safely be run more than once.
await initDatabase()

const questions = [
  { category: 'animals', text: 'How long does it take an elephant to run 1 km?', answer: 2.4, unit: 'minutes' },
  { category: 'space', text: 'How long does it take sunlight to reach Earth?', answer: 8.3, unit: 'minutes' },
  { category: 'space', text: 'How long does it take light to travel from the Moon to Earth?', answer: 1.3, unit: 'seconds' },
]

for (const question of questions) {
  await Question.findOrCreate({ where: { text: question.text }, defaults: question })
}

console.log(`The database now has ${await Question.count()} questions.`)

await sequelize.close()
