'use strict';

const { sequelize } = require('../config/database');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize){
    await queryInterface.addColumn("users", "role", {
      type: Sequelize.ENUM("admin", "mentor", "student"),
      allowNull : false,
      defaultValue: "student"
    })
  },

  async down (queryInterface) {
    await queryInterface.removeColumn("users", "role")
  }
};
