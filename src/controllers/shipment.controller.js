const shipmentService = require("../services/shipment.service");

const createShipment = async (req, res, next) => {
  try {
    const {
      orderId,
      shipmentProviderId,
      packageWeight,
      packageLength,
      packageWidth,
      packageHeight,
      recipientName,
      recipientEmail,
      recipientPhone,
      deliveryAddress
    } = req.body;

    if (!orderId || !shipmentProviderId || packageWeight == null) {
      return res.status(400).json({
        success: false,
        message: "Order ID, provider ID and package weight are required"
      });
    }

    if (
      !Number.isInteger(Number(orderId)) ||
      !Number.isInteger(Number(shipmentProviderId)) ||
      !Number.isFinite(Number(packageWeight)) ||
      Number(packageWeight) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID, provider ID or package weight"
      });
    }

    const shipment = await shipmentService.createShipment({
      orderId: Number(orderId),
      shipmentProviderId: Number(shipmentProviderId),
      packageWeight: Number(packageWeight),
      packageLength,
      packageWidth,
      packageHeight,
      recipientName,
      recipientEmail,
      recipientPhone,
      deliveryAddress
    });

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully",
      data: shipment
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShipment
};
