const { Sequelize } = require ("sequelize")

require('dotenv').config({ quiet: true });
const db = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST, 
  port: process.env.DB_PORT,
  dialect: 'mysql',
  dialectOptions: { decimalNumbers: true }, // DECIMAL → angka
};

const sequelize = new Sequelize(
    `${db.database}`,
    `${db.username}`,
    `${db.password}`,
    {
        port: db.port,
        dialect: db.dialect,
    },
);

const checkConnectionDB = async () => {
    try {
        await sequelize.authenticate();
        console.log("Connection has been established successfully.");
    } catch (eror) {
        console.error("Unable to connect to the database", error);

    }
};

module.exports = { db, sequelize, checkConnectionDB };