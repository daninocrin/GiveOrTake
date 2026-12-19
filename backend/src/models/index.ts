import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'
import { GuessStat } from './guessStat.js'
import { Question } from './question.js'
import { ResetCode } from './resetCode.js'
import { User } from './user.js'

export const initDatabase = async () => {
  await sequelize.authenticate()
  await sequelize.sync()
  await addDifficultyColumn()
}

/** sync() only makes new tables, so an older database gets the new column here. */
const addDifficultyColumn = async () => {
  const queryInterface = sequelize.getQueryInterface()
  const columns = await queryInterface.describeTable('questions')

  if (!columns.difficulty) {
    await queryInterface.addColumn('questions', 'difficulty', {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'medium',
    })
  }
}

export { sequelize, Question, GuessStat, User, ResetCode }
