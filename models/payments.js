const { sequelize } = require("../config/database");
const { DataTypes } = require("sequelize");

const ModelPayments = sequelize.define(
    "payments",
    {
        payment_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        enrollment_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        amount: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        paid_at: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        method: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        timestamps: false,
    }
);

module.exports = ModelPayments;