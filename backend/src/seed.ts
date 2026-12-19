import { sequelize, initDatabase, Question } from './models/index.js'

// Adds the questions to the database. Can safely be run more than once.
await initDatabase()

const questions = [
  { category: 'animals', difficulty: 'medium', text: 'How long would an elephant take to run 1 km at top speed?', answer: 2.4, unit: 'minutes' },
  { category: 'animals', difficulty: 'easy', text: 'How long does it take a chicken egg to hatch?', answer: 21, unit: 'days' },
  { category: 'animals', difficulty: 'medium', text: 'How long did the fastest recorded cheetah take to run 100 m?', answer: 5.95, unit: 'seconds' },
  { category: 'animals', difficulty: 'hard', text: 'How long did the longest recorded chicken flight last?', answer: 13, unit: 'seconds' },
  { category: 'animals', difficulty: 'easy', text: 'How old did the oldest cat ever get?', answer: 38, unit: 'years' },
  { category: 'animals', difficulty: 'hard', text: 'How long did the longest nonstop bird flight last?', answer: 11, unit: 'days' },
  { category: 'animals', difficulty: 'easy', text: 'How old did the oldest dog ever get?', answer: 29, unit: 'years' },

  { category: 'space', difficulty: 'easy', text: 'How long does it take sunlight to reach Earth?', answer: 8.3, unit: 'minutes' },
  { category: 'space', difficulty: 'medium', text: 'How long does it take moonlight to reach Earth?', answer: 1.3, unit: 'seconds' },
  { category: 'space', difficulty: 'easy', text: 'How long does it take the Moon to orbit Earth once?', answer: 27.3, unit: 'days' },
  { category: 'space', difficulty: 'medium', text: 'How long did it take Apollo 11 to land on the Moon after launch?', answer: 102.75, unit: 'hours' },
  { category: 'space', difficulty: 'hard', text: 'How long does it take Mars to orbit the Sun once?', answer: 687, unit: 'days' },
  { category: 'space', difficulty: 'hard', text: 'How long does it take Mercury to orbit the Sun once?', answer: 88, unit: 'days' },
  { category: 'space', difficulty: 'hard', text: 'How long does it take Neptune to orbit the Sun once?', answer: 165, unit: 'years' },
  { category: 'space', difficulty: 'hard', text: 'How long does it take Jupiter to spin around once?', answer: 9.9, unit: 'hours' },
  { category: 'space', difficulty: 'hard', text: 'How long does it take Venus to spin around once?', answer: 243, unit: 'days' },
  { category: 'space', difficulty: 'hard', text: 'How long does it take Pluto to orbit the Sun once?', answer: 248, unit: 'years' },
  { category: 'space', difficulty: 'medium', text: 'How long did the first walk on the Moon last?', answer: 2.5, unit: 'hours' },
  { category: 'space', difficulty: 'medium', text: 'How long can a total solar eclipse last at most?', answer: 7.5, unit: 'minutes' },

  { category: 'history', difficulty: 'medium', text: 'How long did it take to build the Eiffel Tower?', answer: 26, unit: 'months' },
  { category: 'history', difficulty: 'medium', text: 'How long did the Titanic take to sink after hitting the iceberg?', answer: 160, unit: 'minutes' },
  { category: 'history', difficulty: 'medium', text: 'How long did it take to build the Empire State Building?', answer: 410, unit: 'days' },
  { category: 'history', difficulty: 'easy', text: "How long did the Hundred Years' War last?", answer: 116, unit: 'years' },
  { category: 'history', difficulty: 'hard', text: 'How long did the shortest war in history last?', answer: 38, unit: 'minutes' },
  { category: 'history', difficulty: 'easy', text: 'How long did the Berlin Wall stand?', answer: 28, unit: 'years' },
  { category: 'history', difficulty: 'hard', text: 'How long did it take to finish Cologne Cathedral?', answer: 632, unit: 'years' },
  { category: 'history', difficulty: 'medium', text: 'How long did the first trip around the world take?', answer: 3, unit: 'years' },
  { category: 'history', difficulty: 'hard', text: 'How long was the Mona Lisa missing after it was stolen?', answer: 28, unit: 'months' },
  { category: 'history', difficulty: 'easy', text: 'How long did World War I last?', answer: 51, unit: 'months' },
  { category: 'history', difficulty: 'easy', text: 'How long did World War II last?', answer: 6, unit: 'years' },
  { category: 'history', difficulty: 'easy', text: 'How long was Elizabeth II queen?', answer: 70, unit: 'years' },
  { category: 'history', difficulty: 'easy', text: 'How long did the Soviet Union exist?', answer: 69, unit: 'years' },
  { category: 'history', difficulty: 'medium', text: 'How long did the very first airplane flight last?', answer: 12, unit: 'seconds' },
  { category: 'history', difficulty: 'medium', text: 'How long did it take to build the Golden Gate Bridge?', answer: 4.3, unit: 'years' },
  { category: 'history', difficulty: 'medium', text: 'How long did it take to build the Colosseum?', answer: 8, unit: 'years' },
  { category: 'history', difficulty: 'medium', text: 'How long did it take Michelangelo to paint the ceiling of the Sistine Chapel?', answer: 4, unit: 'years' },

  { category: 'sports', difficulty: 'easy', text: 'How long did Usain Bolt take for his 100 m world record?', answer: 9.58, unit: 'seconds' },
  { category: 'sports', difficulty: 'easy', text: 'How long did Usain Bolt take for his 200 m world record?', answer: 19.19, unit: 'seconds' },
  { category: 'sports', difficulty: 'medium', text: 'How long did the longest tennis match last?', answer: 11.1, unit: 'hours' },
  { category: 'sports', difficulty: 'medium', text: 'How long did the fastest World Cup goal take?', answer: 11, unit: 'seconds' },
  { category: 'sports', difficulty: 'hard', text: 'How long did the first Tour de France winner cycle in total?', answer: 94.5, unit: 'hours' },
  { category: 'sports', difficulty: 'medium', text: 'How long did the longest professional baseball game last?', answer: 8.4, unit: 'hours' },

  { category: 'body', difficulty: 'hard', text: 'How long did the longest hiccup attack last?', answer: 68, unit: 'years' },
  { category: 'body', difficulty: 'hard', text: 'How long does a red blood cell live?', answer: 120, unit: 'days' },
  { category: 'body', difficulty: 'easy', text: 'How long did the oldest person ever live?', answer: 122, unit: 'years' },
  { category: 'body', difficulty: 'medium', text: 'How long did the longest kiss ever last?', answer: 58.6, unit: 'hours' },
  { category: 'body', difficulty: 'easy', text: 'How long do you sleep in 80 years, at 8 hours a night?', answer: 26.7, unit: 'years' },

  { category: 'culture', difficulty: 'easy', text: 'How long is the song Bohemian Rhapsody?', answer: 5.9, unit: 'minutes' },
  { category: 'culture', difficulty: 'easy', text: 'How long is the film Titanic?', answer: 194, unit: 'minutes' },
  { category: 'culture', difficulty: 'easy', text: 'How long is the film Shrek?', answer: 90, unit: 'minutes' },
  { category: 'culture', difficulty: 'easy', text: 'How long is the original Lion King film?', answer: 88, unit: 'minutes' },
  { category: 'culture', difficulty: 'easy', text: 'How long did the series Friends run on TV?', answer: 10, unit: 'years' },
  { category: 'culture', difficulty: 'easy', text: 'How long does it take to watch all 8 Harry Potter films?', answer: 19.7, unit: 'hours' },
  { category: 'culture', difficulty: 'easy', text: 'How long does the London Eye take to go around once?', answer: 30, unit: 'minutes' },

  { category: 'science', difficulty: 'medium', text: 'How long would a stone fall from the top of the Eiffel Tower, without air?', answer: 8.2, unit: 'seconds' },
  { category: 'science', difficulty: 'medium', text: 'How long would a stone fall from the top of the Burj Khalifa, without air?', answer: 13, unit: 'seconds' },
  { category: 'science', difficulty: 'medium', text: 'How long does sound take to travel 1 km through air?', answer: 2.9, unit: 'seconds' },

  { category: 'everyday', difficulty: 'medium', text: 'How long would it take to drive to the Moon at 100 km/h, without stopping?', answer: 160, unit: 'days' },
  { category: 'everyday', difficulty: 'hard', text: 'How long would it take to drive to the Sun at 100 km/h, without stopping?', answer: 171, unit: 'years' },
  { category: 'everyday', difficulty: 'medium', text: 'How long does it take to play 10,000 songs of 3 minutes?', answer: 20.8, unit: 'days' },
  { category: 'everyday', difficulty: 'medium', text: 'How long does it take to save 1 million euros with 10 euros a day?', answer: 274, unit: 'years' },
]

for (const question of questions) {
  const [savedQuestion] = await Question.findOrCreate({ where: { text: question.text }, defaults: question })
  await savedQuestion.update({ difficulty: question.difficulty }) // also for questions that were already there
}

console.log(`The database now has ${await Question.count()} questions.`)

await sequelize.close()
