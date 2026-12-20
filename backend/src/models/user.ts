import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

export const User = sequelize.define('User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        email: {
            type: DataTypes.CITEXT,
            allowNull: false,
            unique: true,
            validate: {isEmail: true}
        },
        username: {
            type: DataTypes.CITEXT,
            allowNull: false,
            unique: true,
            validate: {len: [3, 16]}
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        deleteAt: {
            type: DataTypes.DATE
        },
        streak: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        lastFinished: {
            type: DataTypes.DATEONLY
        }
    },

    {tableName: 'users'}
)
