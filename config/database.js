const { Sequelize } = require("sequelize");

require("dotenv").config({ quiet: true });
const isLocalDatabase = ["localhost", "127.0.0.1", "::1"].includes(
  process.env.DB_HOST,
);
const db = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  dialect: "mysql",
  dialectOptions: {
    decimalNumbers: true,
    ...(isLocalDatabase ? { allowPublicKeyRetrieval: true } : {}),
  },
};

const sequelize = new Sequelize(
  db.database,
  db.username,
  db.password,
  {
    host: db.host,
    port: db.port,
    dialect: db.dialect,
    dialectOptions: db.dialectOptions,
  },
);

const checkConnectionDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("Connection has been established successfully.");
  } catch (error) {
    console.error("Unable to connect to the database", error.message);
    throw error;
  }
};

module.exports = { db, sequelize, checkConnectionDB };
