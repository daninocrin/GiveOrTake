import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const Question = sequelize.define('Question',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        category: {
            type: DataTypes.STRING,
            allowNull: false
        },
        difficulty: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'medium',
            validate: {isIn: [['easy', 'medium', 'hard']]}
        },
        text: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {notEmpty: true}
        },
        answer: {
            type: DataTypes.DOUBLE,
            allowNull: false,
            validate: {min: 0.01}
        },
        unit: {
            type: DataTypes.STRING,
            allowNull: false
        },
        lastUsed: {
            type: DataTypes.DATEONLY,
        }

    },

    {tableName: 'questions',} // Ensures that Sequelize pluralizes this correctly.
)