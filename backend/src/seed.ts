import { sequelize, initDatabase, Question } from './models/index.js'

// Adds the questions to the database. Can safely be run more than once.
await initDatabase()

const questions = [
  { category: 'animals', text: 'How long would an elephant take to run 1 km at top speed?', answer: 2.4, unit: 'minutes' },
  { category: 'animals', text: 'How long does it take a chicken egg to hatch?', answer: 21, unit: 'days' },
  { category: 'animals', text: 'How long did the fastest recorded cheetah take to run 100 m?', answer: 5.95, unit: 'seconds' },
  { category: 'animals', text: 'How long did the longest recorded chicken flight last?', answer: 13, unit: 'seconds' },
  { category: 'animals', text: 'How old did the oldest cat ever get?', answer: 38, unit: 'years' },
  { category: 'animals', text: 'How long did the longest nonstop bird flight last?', answer: 11, unit: 'days' },

  { category: 'space', text: 'How long does it take sunlight to reach Earth?', answer: 8.3, unit: 'minutes' },
  { category: 'space', text: 'How long does it take moonlight to reach Earth?', answer: 1.3, unit: 'seconds' },
  { category: 'space', text: 'How long does it take the Moon to orbit Earth once?', answer: 27.3, unit: 'days' },
  { category: 'space', text: 'How long did it take Apollo 11 to land on the Moon after launch?', answer: 102.75, unit: 'hours' },
  { category: 'space', text: 'How long does it take Mars to orbit the Sun once?', answer: 687, unit: 'days' },
  { category: 'space', text: 'How long does it take Mercury to orbit the Sun once?', answer: 88, unit: 'days' },
  { category: 'space', text: 'How long does it take Neptune to orbit the Sun once?', answer: 165, unit: 'years' },
  { category: 'space', text: 'How long does it take Jupiter to spin around once?', answer: 9.9, unit: 'hours' },
  { category: 'space', text: 'How long does it take Venus to spin around once?', answer: 243, unit: 'days' },
  { category: 'space', text: 'How long does it take Pluto to orbit the Sun once?', answer: 248, unit: 'years' },
  { category: 'space', text: 'How long did the first walk on the Moon last?', answer: 2.5, unit: 'hours' },
  { category: 'space', text: 'How long can a total solar eclipse last at most?', answer: 7.5, unit: 'minutes' },

  { category: 'history', text: 'How long did it take to build the Eiffel Tower?', answer: 26, unit: 'months' },
  { category: 'history', text: 'How long did the Titanic take to sink after hitting the iceberg?', answer: 160, unit: 'minutes' },
  { category: 'history', text: 'How long did it take to build the Empire State Building?', answer: 410, unit: 'days' },
  { category: 'history', text: "How long did the Hundred Years' War last?", answer: 116, unit: 'years' },
  { category: 'history', text: 'How long did the shortest war in history last?', answer: 38, unit: 'minutes' },
  { category: 'history', text: 'How long did the Berlin Wall stand?', answer: 28, unit: 'years' },
  { category: 'history', text: 'How long did it take to finish Cologne Cathedral?', answer: 632, unit: 'years' },
  { category: 'history', text: 'How long did the first trip around the world take?', answer: 3, unit: 'years' },
  { category: 'history', text: 'How long was the Mona Lisa missing after it was stolen?', answer: 28, unit: 'months' },

  { category: 'sports', text: 'How long did Usain Bolt take for his 100 m world record?', answer: 9.58, unit: 'seconds' },
  { category: 'sports', text: 'How long did Usain Bolt take for his 200 m world record?', answer: 19.19, unit: 'seconds' },
  { category: 'sports', text: 'How long did the longest tennis match last?', answer: 11.1, unit: 'hours' },
  { category: 'sports', text: 'How long did the fastest World Cup goal take?', answer: 11, unit: 'seconds' },
  { category: 'sports', text: 'How long did the first Tour de France winner cycle in total?', answer: 94.5, unit: 'hours' },
  { category: 'sports', text: 'How long did the longest professional baseball game last?', answer: 8.4, unit: 'hours' },

  { category: 'body', text: 'How long did the longest hiccup attack last?', answer: 68, unit: 'years' },
  { category: 'body', text: 'How long does a red blood cell live?', answer: 120, unit: 'days' },

  { category: 'culture', text: 'How long is the song Bohemian Rhapsody?', answer: 5.9, unit: 'minutes' },
  { category: 'culture', text: 'How long is the film Titanic?', answer: 194, unit: 'minutes' },

  { category: 'science', text: 'How long would a stone fall from the top of the Eiffel Tower, without air?', answer: 8.2, unit: 'seconds' },
  { category: 'science', text: 'How long does sound take to travel 1 km through air?', answer: 2.9, unit: 'seconds' },
]

for (const question of questions) {
  await Question.findOrCreate({ where: { text: question.text }, defaults: question })
}

console.log(`The database now has ${await Question.count()} questions.`)

await sequelize.close()
