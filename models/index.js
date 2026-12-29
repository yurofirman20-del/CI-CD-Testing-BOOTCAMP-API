const ModelClass = require ("./class")
const ModelMentor = require ("./mentor")
const ModelStudent = require("./students")

ModelClass.belongsTo(ModelMentor,{
  foreignKey: "mentor_id",
  as: "mentors"
})
ModelMentor.hasMany(ModelClass, {
  foreignKey: "mentor_id",
  as: "classes",
})

module.exports = {ModelClass , ModelMentor, ModelStudent}