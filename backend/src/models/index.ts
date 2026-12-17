import { sequelize } from '../config/database.js'
import { Question } from './question.js'

export const initDatabase = async () => {
  await sequelize.authenticate()
  await sequelize.sync()
}

export { sequelize,Question }