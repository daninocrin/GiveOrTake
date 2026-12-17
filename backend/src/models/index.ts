import { sequelize } from '../config/database.js'

export const initDatabase = async () => {
  await sequelize.authenticate()
}