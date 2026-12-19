import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

// one row for each question on each day, only totals and nothing about the player
export const GuessStat = sequelize.define('GuessStat',
    {
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        questionId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        guesses: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        goodGuesses: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        }
    },

    {
        tableName: 'guess_stats',
        indexes: [{ unique: true, fields: ['date', 'questionId'] }] // a question has only one row per day
    }
)
