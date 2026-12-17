import { sequelize, initDatabase, Question } from './models/index.js'

// Adds the questions to the database. Can safely be run more than once.
await initDatabase()

const questions = [
  { category: 'animals', text: 'How long does it take an elephant to run 1 km?', answer: 2.4, unit: 'minutes' },
  { category: 'space', text: 'How long does it take sunlight to reach Earth?', answer: 8.3, unit: 'minutes' },
  { category: 'space', text: 'How long does it take light to travel from the Moon to Earth?', answer: 1.3, unit: 'seconds' },
  { category: 'space', text: 'How long does it take the International Space Station to orbit Earth once?', answer: 92, unit: 'minutes' },
  { category: 'space', text: 'How long does it take the Moon to orbit Earth once?', answer: 27.3, unit: 'days' },
  { category: 'sports', text: 'How long did Usain Bolt take to run his 100 m world record?', answer: 9.58, unit: 'seconds' },
  { category: 'animals', text: 'How long is an African elephant pregnant?', answer: 22, unit: 'months' },
  { category: 'animals', text: 'How long does it take a chicken egg to hatch?', answer: 21, unit: 'days' },
  { category: 'history', text: 'How long did it take Apollo 11 to land on the Moon after launch?', answer: 102.75, unit: 'hours' },
  { category: 'history', text: 'How long did it take to build the Eiffel Tower?', answer: 26, unit: 'months' },
]

for (const question of questions) {
  await Question.findOrCreate({ where: { text: question.text }, defaults: question })
}

console.log(`The database now has ${await Question.count()} questions.`)

await sequelize.close()
