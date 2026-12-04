const { Shipment, Order, ShipmentProvider } = require("../models");
const { fn, col } = require("sequelize");

const getDashboardStats = async () => {

  const totalShipments = await Shipment.count();

  const statusCounts = await Shipment.findAll({
    attributes: [
      "status",
      [fn("COUNT", col("id")), "count"]
    ],
    group: ["status"],
    raw: true
  });

  const counts = {};

  statusCounts.forEach((item) => {
    counts[item.status] = Number(item.count);
  });

  const recentShipments = await Shipment.findAll({
    include: [
      {
        model: Order,
        as: "order",
        attributes: ["id", "orderNumber", "customerName"]
      },
      {
        model: ShipmentProvider,
        as: "provider",
        attributes: ["id", "name", "code"]
      }
    ],
    order: [["createdAt", "DESC"]],
    limit: 5
  });

  return {
    statistics: {
      totalShipments,
      booked: counts.BOOKED || 0,
      dispatched: counts.DISPATCHED || 0,
      inTransit: counts.IN_TRANSIT || 0,
      outForDelivery: counts.OUT_FOR_DELIVERY || 0,
      delivered: counts.DELIVERED || 0,
      failed: counts.DELIVERY_FAILED || 0,
      returned: counts.RETURNED || 0,
      failedOrReturned:
        (counts.DELIVERY_FAILED || 0) + (counts.RETURNED || 0)
    },
    recentShipments
  };
};

module.exports = { getDashboardStats };