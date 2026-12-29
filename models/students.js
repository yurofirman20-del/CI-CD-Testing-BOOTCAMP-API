const { sequelize } = require("../config/database");
const { DataTypes } = require("sequelize");

const ModelStudent = sequelize.define(
    "students",
    {
        student_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        full_name: DataTypes.STRING,
        email: DataTypes.STRING,
        city: DataTypes.STRING,
        created_at: DataTypes.DATE,
        is_active: DataTypes.BOOLEAN,
    },
    {
        timestamps: false,
    }
);

module.exports = ModelStudent;