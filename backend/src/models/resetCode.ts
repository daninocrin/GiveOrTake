import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

// the code for a forgotten password, a player has at most one
export const ResetCode = sequelize.define('ResetCode',
    {
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true
        },
        codeHash: {
            type: DataTypes.STRING, // hashed, just like a password
            allowNull: false
        },
        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        triesLeft: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },

    {tableName: 'reset_codes'}
)
