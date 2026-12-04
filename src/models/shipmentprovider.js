"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ShipmentProvider extends Model {
    static associate(models) {

      ShipmentProvider.hasMany(models.Shipment, {
        foreignKey: "shipmentProviderId",
        as: "shipments"
      });
    }
  }

  ShipmentProvider.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      name: {
        type: DataTypes.STRING,
        allowNull: false
      },

      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },

      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      }
    },
    {
      sequelize,
      modelName: "ShipmentProvider",
      tableName: "shipment_providers",
      timestamps: true
    }
  );

  return ShipmentProvider;
};