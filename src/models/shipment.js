"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Shipment extends Model {
    static associate(models) {

      Shipment.belongsTo(models.Order, {
        foreignKey: "orderId",
        as: "order"
      });

      Shipment.belongsTo(models.ShipmentProvider, {
        foreignKey: "shipmentProviderId",
        as: "provider"
      });

      Shipment.hasMany(models.TrackingEvent, {
        foreignKey: "shipmentId",
        as: "trackingEvents"
      });
    }
  }

  Shipment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      shipmentReference: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },

      orderId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },

      shipmentProviderId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },

      trackingNumber: {
        type: DataTypes.STRING,
        allowNull: false
      },

      recipientName: {
        type: DataTypes.STRING,
        allowNull: false
      },

      recipientEmail: {
        type: DataTypes.STRING,
        allowNull: false
      },

      recipientPhone: {
        type: DataTypes.STRING,
        allowNull: false
      },

      deliveryAddress: {
        type: DataTypes.TEXT,
        allowNull: false
      },

      packageWeight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },

      packageLength: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
      },

      packageWidth: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
      },

      packageHeight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
      },

      status: {
        type: DataTypes.ENUM(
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
      }
    },
    {
      sequelize,
      modelName: "Shipment",
      tableName: "shipments",
      timestamps: true,

      indexes: [
        {
          fields: ["orderId"]
        },
        {
          fields: ["status"]
        },
        {
          unique: true,
          fields: ["shipmentProviderId", "trackingNumber"]
        }
      ]
    }
  );

  return Shipment;
};