const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Order = require("./order")(sequelize, DataTypes);

const Shipment = require("./shipment")(sequelize, DataTypes);

const ShipmentProvider = require("./shipmentprovider")(
  sequelize,
  DataTypes
);

const TrackingEvent = require("./trackingevent")(
  sequelize,
  DataTypes
);

const models = {
  Order,
  Shipment,
  ShipmentProvider,
  TrackingEvent
};

Object.values(models).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(models);
  }
});

module.exports = {
  ...models,
  sequelize
};