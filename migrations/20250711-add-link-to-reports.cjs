'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Reports', 'link', {
      type: Sequelize.STRING,   // atau Sequelize.TEXT jika butuh URL panjang
      allowNull: true,          // opsional
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Reports', 'link');
  }
};
