const { randomUUID } = require("crypto");

const {
  Order,
  Shipment,
  ShipmentProvider,
  TrackingEvent,
  sequelize
} = require("../models");

const createShipment = async (shipmentData) => {
  return await sequelize.transaction(async (transaction) => {

    const order = await Order.findByPk(shipmentData.orderId, {
      transaction
    });

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    if (order.status !== "PROCESSED") {
      const error = new Error(
        "Shipment can only be created for processed orders"
      );
      error.statusCode = 400;
      throw error;
    }

    const provider = await ShipmentProvider.findByPk(
      shipmentData.shipmentProviderId,
      { transaction }
    );

    if (!provider) {
      const error = new Error("Shipment provider not found");
      error.statusCode = 404;
      throw error;
    }

    if (!provider.isActive) {
      const error = new Error("Selected provider is inactive");
      error.statusCode = 400;
      throw error;
    }

    const uniqueId = randomUUID();

    const shipmentReference = `SHP-${uniqueId
      .replace(/-/g, "")
      .slice(0, 12)
      .toUpperCase()}`;

    const trackingNumber = `TRK-${uniqueId
      .replace(/-/g, "")
      .slice(12, 24)
      .toUpperCase()}`;

    const shipment = await Shipment.create(
      {
        shipmentReference,
        orderId: order.id,
        shipmentProviderId: provider.id,
        trackingNumber,

        recipientName:
          shipmentData.recipientName || order.customerName,

        recipientEmail:
          shipmentData.recipientEmail || order.customerEmail,

        recipientPhone:
          shipmentData.recipientPhone || order.customerPhone,

        deliveryAddress:
          shipmentData.deliveryAddress || order.deliveryAddress,

        packageWeight: shipmentData.packageWeight,
        packageLength: shipmentData.packageLength || null,
        packageWidth: shipmentData.packageWidth || null,
        packageHeight: shipmentData.packageHeight || null,

        status: "BOOKED"
      },
      { transaction }
    );

    await TrackingEvent.create(
      {
        shipmentId: shipment.id,
        externalEventId: `LOCAL-INITIAL-${uniqueId}`,
        status: "BOOKED",
        description: "Shipment booked successfully",
        location: null,
        eventTime: new Date()
      },
      { transaction }
    );

    return await Shipment.findByPk(shipment.id, {
      include: [
        {
          model: Order,
          as: "order"
        },
        {
          model: ShipmentProvider,
          as: "provider"
        },
        {
          model: TrackingEvent,
          as: "trackingEvents"
        }
      ],
      transaction
    });
  });
};

module.exports = {
  createShipment
};