"use strict";

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("shipments", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      shipmentReference: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },

      // Relationship with Orders
      orderId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "orders",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      // Relationship with Shipment Providers
      shipmentProviderId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "shipment_providers",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },

      trackingNumber: {
        type: Sequelize.STRING,
        allowNull: false
      },

      recipientName: {
        type: Sequelize.STRING,
        allowNull: false
      },

      recipientEmail: {
        type: Sequelize.STRING,
        allowNull: false
      },

      recipientPhone: {
        type: Sequelize.STRING,
        allowNull: false
      },

      deliveryAddress: {
        type: Sequelize.TEXT,
        allowNull: false
      },

      packageWeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },

      packageLength: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },

      packageWidth: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },

      packageHeight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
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
        allowNull: false,
        defaultValue: "BOOKED"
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

    // Prevent duplicate tracking numbers for the same provider
    await queryInterface.addIndex(
      "shipments",
      ["shipmentProviderId", "trackingNumber"],
      {
        unique: true,
        name: "unique_provider_tracking_number"
      }
    );

    // Improve order-based shipment searches
    await queryInterface.addIndex(
      "shipments",
      ["orderId"],
      {
        name: "idx_shipments_order_id"
      }
    );

    // Improve status-based filtering
    await queryInterface.addIndex(
      "shipments",
      ["status"],
      {
        name: "idx_shipments_status"
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("shipments");
  }
};