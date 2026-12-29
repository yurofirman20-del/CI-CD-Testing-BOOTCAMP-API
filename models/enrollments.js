const { sequelize  } = require ("../config/database")
const { DataTypes, STRING} = require("sequelize")

const ModelStudents = sequelize.define(
  "students",
  {
    enrollment_id:{
      type: DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement: true,
    },
    student_id:{
      type: DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement: true,
    },
    class_id:{
      type: DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement: true,
    },
    enrolled_at: DataTypes.DATE,
    score: DataTypes. INTEGER,
  },
  {timestamps: false}
);

module.exports = ModelStudents;