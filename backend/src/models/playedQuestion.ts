import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

// which questions a player did on which day, but not what they guessed
export const PlayedQuestion = sequelize.define('PlayedQuestion',
    {
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        questionId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },

    {
        tableName: 'played_questions',
        indexes: [{ unique: true, fields: ['userId', 'date', 'questionId'] }] // a question only counts once
    }
)
