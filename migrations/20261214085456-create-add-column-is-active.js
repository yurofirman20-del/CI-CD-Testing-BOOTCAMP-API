'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("classes","is_active",{
      type: Sequelize.BOOLEAN, 
      defaultValue: true, 
      allowNull: false
    }) 
    await queryInterface.addColumn("mentors",'is_active',{
      type: Sequelize.BOOLEAN, 
      defaultValue: true, 
      allowNull: false}) 
    await queryInterface.addColumn("students",'is_active',{
      type: Sequelize.BOOLEAN, 
      defaultValue: true, 
      allowNull: false}) 
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("classes", "is_active");
    await queryInterface.removeColumn("mentors", "is_active");
    await queryInterface.removeColumn("students", "is_active");
  }
};