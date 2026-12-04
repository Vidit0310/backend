"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      Order.hasMany(models.Shipment, {
        foreignKey: "orderId",
        as: "shipments"
      });
    }
  }

  Order.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      orderNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },

      customerName: {
        type: DataTypes.STRING,
        allowNull: false
      },

      customerEmail: {
        type: DataTypes.STRING,
        allowNull: false
      },

      customerPhone: {
        type: DataTypes.STRING,
        allowNull: false
      },

      deliveryAddress: {
        type: DataTypes.TEXT,
        allowNull: false
      },

      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "PENDING"
      }
    },
    {
      sequelize,
      modelName: "Order",
      tableName: "orders",
      timestamps: true
    }
  );

  return Order;
};