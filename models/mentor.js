const { sequelize } = require ("../config/database")
const { DataTypes } = require("sequelize")

const ModelMentor = sequelize.define(
    "mentors",
    {
        mentor_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
    },
    {timestamps: false},
)

module.exports = ModelMentor;