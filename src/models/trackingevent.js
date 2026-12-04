"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class TrackingEvent extends Model {
    static associate(models) {

      TrackingEvent.belongsTo(models.Shipment, {
        foreignKey: "shipmentId",
        as: "shipment"
      });
    }
  }

  TrackingEvent.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      shipmentId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },

      externalEventId: {
        type: DataTypes.STRING,
        allowNull: false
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
        allowNull: false
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: false
      },

      location: {
        type: DataTypes.STRING,
        allowNull: true
      },

      eventTime: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    {
      sequelize,
      modelName: "TrackingEvent",
      tableName: "tracking_events",
      timestamps: true,

      indexes: [
        {
          unique: true,
          fields: ["shipmentId", "externalEventId"]
        },
        {
          fields: ["shipmentId", "eventTime"]
        }
      ]
    }
  );

  return TrackingEvent;
};