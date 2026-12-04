"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("orders", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      orderNumber: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },

      customerName: {
        type: Sequelize.STRING,
        allowNull: false
      },

      customerEmail: {
        type: Sequelize.STRING,
        allowNull: false
      },

      customerPhone: {
        type: Sequelize.STRING,
        allowNull: false
      },

      deliveryAddress: {
        type: Sequelize.TEXT,
        allowNull: false
      },

      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "PENDING" 
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("orders");
  }
};