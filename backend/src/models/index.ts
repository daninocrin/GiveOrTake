import { DataTypes, type ModelAttributeColumnOptions } from 'sequelize'
import { sequelize } from '../config/database.js'
import { GuessStat } from './guessStat.js'
import { PlayedQuestion } from './playedQuestion.js'
import { Question } from './question.js'
import { ResetCode } from './resetCode.js'
import { User } from './user.js'

export const initDatabase = async () => {
  await sequelize.authenticate()
  await sequelize.sync()
  await addColumn('questions', 'difficulty', {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'medium',
  })
  await addColumn('users', 'deleteAt', { type: DataTypes.DATE })
  await addColumn('users', 'streak', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  await addColumn('users', 'lastFinished', { type: DataTypes.DATEONLY })
}

/** sync() only makes new tables, so an older database gets its new columns here. */
const addColumn = async (table: string, name: string, options: ModelAttributeColumnOptions) => {
  const queryInterface = sequelize.getQueryInterface()
  const columns = await queryInterface.describeTable(table)

  if (!columns[name]) await queryInterface.addColumn(table, name, options)
}

export { sequelize, Question, GuessStat, User, ResetCode, PlayedQuestion }
