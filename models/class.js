const { sequelize  } = require ("../config/database")
const { DataTypes, STRING} = require("sequelize")

const ModelClass = sequelize.define(
  "classes",
  {
    class_id:{
      type: DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement: true,
    },
    class_name: DataTypes.STRING,
    category: DataTypes. STRING,
    price: DataTypes. INTEGER,
    start_date: DataTypes.DATE,
    mentor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
        model: "mentors",
        key: "mentor_id"
    }
    },
    is_active:DataTypes.BOOLEAN,
  },
  {timestamps: false}
);

module.exports = ModelClass;