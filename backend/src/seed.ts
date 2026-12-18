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
  { category: 'space', text: 'How long does it take Mars to orbit the Sun once?', answer: 687, unit: 'days' },
  { category: 'space', text: 'How long does it take Mercury to orbit the Sun once?', answer: 88, unit: 'days' },
  { category: 'space', text: 'How long does it take Neptune to orbit the Sun once?', answer: 165, unit: 'years' },
  { category: 'space', text: 'How long does it take Jupiter to spin around once?', answer: 9.9, unit: 'hours' },
  { category: 'space', text: "How long does it take Halley's Comet to orbit the Sun once?", answer: 76, unit: 'years' },
  { category: 'space', text: 'How long does it take light from Proxima Centauri, the nearest star after the Sun, to reach Earth?', answer: 4.2, unit: 'years' },
  { category: 'animals', text: 'How long is a dog pregnant?', answer: 63, unit: 'days' },
  { category: 'animals', text: 'How long is a red kangaroo pregnant?', answer: 33, unit: 'days' },
  { category: 'animals', text: 'How long does it take an emperor penguin egg to hatch?', answer: 65, unit: 'days' },
  { category: 'animals', text: 'How long does it take a worker honey bee to grow from egg to adult?', answer: 21, unit: 'days' },
  { category: 'animals', text: 'How long did the fastest recorded cheetah take to run 100 m?', answer: 5.95, unit: 'seconds' },
  { category: 'sports', text: 'How long did Usain Bolt take to run his 200 m world record?', answer: 19.19, unit: 'seconds' },
  { category: 'sports', text: 'How long did Roger Bannister take to run his famous mile in 1954?', answer: 3.99, unit: 'minutes' },
  { category: 'sports', text: 'How long did Eliud Kipchoge take to run a marathon in Vienna in 2019?', answer: 119.67, unit: 'minutes' },
  { category: 'history', text: 'How long did it take the Titanic to sink after hitting the iceberg?', answer: 160, unit: 'minutes' },
  { category: 'history', text: "How long did the Wright brothers' first powered flight last?", answer: 12, unit: 'seconds' },
  { category: 'history', text: "How long did Yuri Gagarin's first space flight last?", answer: 108, unit: 'minutes' },
  { category: 'history', text: 'How long did it take to build the Empire State Building?', answer: 410, unit: 'days' },
  { category: 'history', text: "How long did the Hundred Years' War last?", answer: 116, unit: 'years' },
  { category: 'history', text: 'How long did Charles Lindbergh take to fly from New York to Paris in 1927?', answer: 33.5, unit: 'hours' },
]

for (const question of questions) {
  await Question.findOrCreate({ where: { text: question.text }, defaults: question })
}

console.log(`The database now has ${await Question.count()} questions.`)

await sequelize.close()
