"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("tracking_events", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      shipmentId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "shipments",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },

      externalEventId: {
        type: Sequelize.STRING,
        allowNull: false
      },

      status: {
        type: Sequelize.ENUM(
          "BOOKED",
          "DISPATCHED",
          "IN_TRANSIT",
          "OUT_FOR_DELIVERY",
          "DELIVERED",
          "DELIVERY_FAILED",
          "RETURNED"
        ),
        allowNull: false
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: false
      },

      location: {
        type: Sequelize.STRING,
        allowNull: true
      },

      eventTime: {
        type: Sequelize.DATE,
        allowNull: false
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

    await queryInterface.addIndex(
      "tracking_events",
      ["shipmentId", "externalEventId"],
      {
        unique: true,
        name: "unique_shipment_external_event"
      }
    );

    await queryInterface.addIndex(
      "tracking_events",
      ["shipmentId", "eventTime"],
      {
        name: "idx_tracking_shipment_event_time"
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("tracking_events");
  }
};